import AudioToolbox
import Capacitor
import CoreHaptics
import SwiftUI

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

// The screen with the game in it, with our own small addition to the phone functions (below).
class GameViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TapsPlugin())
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
