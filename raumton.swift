// raumton <quelle.mov> <aus.wav> <stil> <stärke 0–1>
// Apples Audio-Mix (Fotos › Bearbeiten › Audio-Mix) auf dem Mac, seit macOS 26: Das iPhone nimmt neben der Stereospur eine
// Raumtonspur (APAC, 4 Kanäle) auf. Der Mix „studio“ trennt die Stimme vom Raum und nimmt den Nachhall heraus, ohne Download
// und ohne Upload. Ausgabe: Stereo 48 kHz 24 Bit, Versatz zur Stereospur etwa 44 ms (vorbereiten.mjs misst und gleicht aus).
// Anlass: Abdullah 07.12.2026, „Ton muss generell angepasst werden, weil so hallt es zu stark“ (Mein Lernsystem fürs Semester).
import Foundation
import AVFoundation
import Cinematic
func fehler(_ s: String) -> Never { FileHandle.standardError.write((s + "\n").data(using: .utf8)!); exit(1) }
let a = CommandLine.arguments
guard a.count >= 5 else { fehler("Aufruf: raumton quelle aus.wav studio|inframe|cinematic stärke") }
let stile: [String: CNSpatialAudioRenderingStyle] = ["studio": .studio, "inframe": .inFrame, "cinematic": .cinematic]
guard let stil = stile[a[3]], let staerke = Float(a[4]), staerke >= 0, staerke <= 1 else { fehler("Stil oder Stärke unbekannt: \(a[3]) \(a[4])") }
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1]))
guard CNAssetSpatialAudioInfo.isSupported else { fehler("Dieser Mac unterstützt den Audio-Mix nicht.") }
guard await CNAssetSpatialAudioInfo.assetContainsSpatialAudio(asset: asset) else { fehler("Die Aufnahme hat keine Raumtonspur (iPhone: Einstellungen › Kamera › Tonaufnahme › 3D-Audio).") }
let info = try await CNAssetSpatialAudioInfo(asset: asset)
let reader = try AVAssetReader(asset: asset)
var einstellung = info.assetReaderOutputSettings(for: .stereo)
einstellung[AVFormatIDKey] = kAudioFormatLinearPCM
let out = AVAssetReaderAudioMixOutput(audioTracks: [info.defaultSpatialAudioTrack], audioSettings: einstellung)
out.audioMix = info.audioMix(effectIntensity: staerke, renderingStyle: stil)
reader.add(out)
guard reader.startReading() else { fehler("Lesen: \(String(describing: reader.error))") }
var datei: AVAudioFile? = nil, n = 0
while let sb = out.copyNextSampleBuffer() {
  let fmt = AVAudioFormat(cmAudioFormatDescription: CMSampleBufferGetFormatDescription(sb)!), k = AVAudioFrameCount(CMSampleBufferGetNumSamples(sb))
  guard k > 0, let buf = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: k) else { continue }
  buf.frameLength = k
  CMSampleBufferCopyPCMDataIntoAudioBufferList(sb, at: 0, frameCount: Int32(k), into: buf.mutableAudioBufferList)
  if datei == nil { datei = try AVAudioFile(forWriting: URL(fileURLWithPath: a[2]), settings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: fmt.sampleRate, AVNumberOfChannelsKey: fmt.channelCount, AVLinearPCMBitDepthKey: 24, AVLinearPCMIsFloatKey: false], commonFormat: fmt.commonFormat, interleaved: fmt.isInterleaved) }
  try datei!.write(from: buf); n += Int(k)
}
if reader.status == .failed { fehler("Fehler: \(String(describing: reader.error))") }
datei = nil
print("{\"werte\": \(n)}")
