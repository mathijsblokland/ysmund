// PNGs are compressed already. Write an uncompressed ZIP with UTF-8 filenames.
window.campaignZip = async function(entries) {
  const local=[], central=[]
  let position=0
  function buffer(length, fields) {
    const view=new DataView(new ArrayBuffer(length))
    for (const [offset,value,wide] of fields)
      if (wide) view.setUint32(offset,value,true)
      else view.setUint16(offset,value,true)
    return view.buffer
  }
  const table=Uint32Array.from({length:256},(_,value)=>{
    for(let i=0;i<8;i++) value=(value>>>1)^((value&1)?0xedb88320:0)
    return value
  })
  for(const [path,blob] of entries) {
    const name=new TextEncoder().encode(path)
    const bytes=new Uint8Array(await blob.arrayBuffer())
    let crc=-1
    for(const byte of bytes) crc=(crc>>>8)^table[(crc^byte)&255]
    if(position+bytes.length>=0xffffffff || entries.length>=65535) throw Error('ZIP too large')
    const fields=[[4,20],[6,2048],[12,33],[14,~crc,true],[18,bytes.length,true],
      [22,bytes.length,true],[26,name.length]]
    local.push(buffer(30,[[0,0x04034b50,true],...fields]),name,blob)
    central.push(buffer(46,[[0,0x02014b50,true],[4,20],...fields.map(([offset,...rest])=>[offset+2,...rest]),[42,position,true]]),name)
    position+=30+name.length+bytes.length
  }
  const index=new Blob(central)
  const end=buffer(22,[[0,0x06054b50,true],[8,entries.length],[10,entries.length],[12,index.size,true],[16,position,true]])
  return new Blob([...local,index,end],{type:'application/zip'})
}
