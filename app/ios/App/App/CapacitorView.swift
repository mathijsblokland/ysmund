import AudioToolbox
import AuthenticationServices
import Capacitor
import CoreHaptics
import CryptoKit
import SwiftUI

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

// The screen with the game in it, with our own small additions to the phone functions (below).
class GameViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TapsPlugin())
        bridge?.registerPluginInstance(ApplePlugin())
    }
}

// Vibration, asked for by js/device.js as "Taps". The standard plugin (Haptics) makes a new generator for every tap and
// always answers "done", also when the phone did nothing. This keeps the motor ready, can tap harder, and says how it went.
//   ready()  warms up the motor
//   play({ taps: [{ at, strength, sharp, long }] })  times in seconds, strength and sharp from 0 to 1
// Both answer { ok, way, hardware, lowPower, error }.
@objc(TapsPlugin)
public class TapsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TapsPlugin"
    public let jsName = "Taps"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ready", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise)
    ]
    private var engine: CHHapticEngine?

    @objc public func ready(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.answer(call) { _ = try self.motor() } }
    }

    @objc public func play(_ call: CAPPluginCall) {
        let taps = (call.getArray("taps") ?? []).compactMap { $0 as? JSObject }
        DispatchQueue.main.async {
            self.answer(call) {
                let player = try self.motor().makePlayer(with: CHHapticPattern(events: taps.flatMap(self.events), parameters: []))
                try player.start(atTime: CHHapticTimeImmediate)
            }
        }
    }

    // A tap is a knock; with "long" the motor also keeps pushing for a moment, which makes the knock heavier.
    private func events(_ tap: JSObject) -> [CHHapticEvent] {
        func number(_ key: String, _ other: Double) -> Double { (tap[key] as? NSNumber)?.doubleValue ?? other }
        let at = number("at", 0), long = number("long", 0)
        let feel = [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(number("strength", 1))),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(number("sharp", 0.5)))
        ]
        var out = [CHHapticEvent(eventType: .hapticTransient, parameters: feel, relativeTime: at)]
        if long > 0 { out.append(CHHapticEvent(eventType: .hapticContinuous, parameters: feel, relativeTime: at, duration: long)) }
        return out
    }

    private func motor() throws -> CHHapticEngine {
        let motor: CHHapticEngine
        if let engine { motor = engine } else {
            motor = try CHHapticEngine()
            motor.playsHapticsOnly = true   // stays out of the way of the sound of the game
            motor.resetHandler = { [weak self] in DispatchQueue.main.async { self?.engine = nil } }
            engine = motor
        }
        try motor.start()   // does nothing when it runs already; iOS stops it when the game goes to the background
        return motor
    }

    private func answer(_ call: CAPPluginCall, _ work: () throws -> Void) {
        let hardware = CHHapticEngine.capabilitiesForHardware().supportsHaptics
        var ok = hardware, way = "taps", problem = ""
        if hardware {
            do { try work() } catch { engine = nil; ok = false; problem = error.localizedDescription }
        }
        if !ok && call.methodName == "play" { way = "buzz"; AudioServicesPlaySystemSound(kSystemSoundID_Vibrate) }
        call.resolve(["ok": ok, "way": way, "hardware": hardware, "lowPower": ProcessInfo.processInfo.isLowPowerModeEnabled, "error": problem])
    }
}

// Sign in with Apple, asked for by js/device.js as "Apple".
//   signIn({ nonce })  shows Apple's own window; answers { token, code }
// Only the email address is asked, never the name. Apple gets the SHA-256 of the nonce and the database gets the nonce
// itself, so that a token of another moment is worth nothing. Stopped by the player: rejects with code "stopped".
@objc(ApplePlugin)
public class ApplePlugin: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    public let identifier = "ApplePlugin"
    public let jsName = "Apple"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise)
    ]
    private var waiting: CAPPluginCall?

    @objc public func signIn(_ call: CAPPluginCall) {
        guard let nonce = call.getString("nonce"), !nonce.isEmpty else { call.reject("no nonce", "failed"); return }
        DispatchQueue.main.async {
            if self.waiting != nil { call.reject("already asking", "failed"); return }
            self.waiting = call
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.email]
            request.nonce = SHA256.hash(data: Data(nonce.utf8)).map { String(format: "%02x", $0) }.joined()
            let window = ASAuthorizationController(authorizationRequests: [request])
            window.delegate = self
            window.presentationContextProvider = self
            window.performRequests()
        }
    }

    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        bridge?.viewController?.view.window ?? ASPresentationAnchor()
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        let call = waiting
        waiting = nil
        guard let who = authorization.credential as? ASAuthorizationAppleIDCredential,
              let token = who.identityToken.flatMap({ String(data: $0, encoding: .utf8) }) else { call?.reject("no token", "failed"); return }
        call?.resolve(["token": token, "code": who.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? ""])
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let call = waiting
        waiting = nil
        let stopped = (error as? ASAuthorizationError)?.code == .canceled
        call?.reject(error.localizedDescription, stopped ? "stopped" : "failed")
    }
}
