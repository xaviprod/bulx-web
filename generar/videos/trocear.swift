/* Bulx · prepara un vídeo de los manuales para la web (30/12/2026).

   bulx.es se sirve como sitio estático de Render y NO contesta a peticiones por trozos (Range): un .mp4 normal no
   se reproduce en Safari ni en el iPhone. Por eso cada vídeo va partido en trozos pequeños (HLS con fMP4).

   swiftc -O trocear.swift -o /tmp/trocear
   /tmp/trocear hls    <entrada.mp4> <carpeta>                          → indice.m3u8, inicio.mp4, 01.m4s…
   /tmp/trocear avance <entrada.mp4> <salida.mp4> <desde> <hasta> <ancho> <kbps>   (sin sonido, a 30 imágenes)
   /tmp/trocear foto   <entrada.mp4> <salida.jpg> <segundo> <ancho>
*/
import AVFoundation
import AppKit
import UniformTypeIdentifiers

let a = CommandLine.arguments, modo = a[1], asset = AVURLAsset(url: URL(fileURLWithPath: a[2]))
let color: [String: Any] = [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]
func video(_ ancho: Int, _ bits: Int, _ clave: Double) -> AVAssetWriterInput {
  AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: ancho, AVVideoHeightKey: ancho * 9 / 16, AVVideoColorPropertiesKey: color,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bits, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoH264EntropyModeKey: AVVideoH264EntropyModeCABAC, AVVideoMaxKeyFrameIntervalDurationKey: clave]])
}
final class Trozos: NSObject, AVAssetWriterDelegate {
  let carpeta: URL; var n = 0, lista: [String] = [], mayor = 0.0
  init(_ c: URL) { carpeta = c }
  func assetWriter(_ w: AVAssetWriter, didOutputSegmentData d: Data, segmentType t: AVAssetSegmentType, segmentReport r: AVAssetSegmentReport?) {
    if t == .initialization { try! d.write(to: carpeta.appendingPathComponent("inicio.mp4")); return }
    n += 1; let nombre = String(format: "%02d.m4s", n); try! d.write(to: carpeta.appendingPathComponent(nombre))
    let s = r?.trackReports.first(where: { $0.mediaType == .video })?.duration.seconds ?? 0; mayor = max(mayor, s)
    lista.append(String(format: "#EXTINF:%.5f,\n%@", s, nombre))
  }
}
func pasar(_ pares: [(AVAssetWriterInput, AVAssetReaderOutput)], _ filtro: @escaping (AVAssetWriterInput, Int) -> Bool) {
  let g = DispatchGroup()
  for (i, o) in pares { g.enter(); var k = 0
    i.requestMediaDataWhenReady(on: DispatchQueue(label: "p\(k)")) { while i.isReadyForMoreMediaData { guard let s = o.copyNextSampleBuffer() else { i.markAsFinished(); g.leave(); return }; if filtro(i, k) { i.append(s) }; k += 1 } } }
  g.wait()
}
let pixeles: [String: Any] = [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange]
let pista = asset.tracks(withMediaType: .video)[0], fin = DispatchSemaphore(value: 0)

if modo == "foto" {
  let g = AVAssetImageGenerator(asset: asset); g.requestedTimeToleranceBefore = .zero; g.requestedTimeToleranceAfter = CMTime(value: 1, timescale: 30); let w = CGFloat(Double(a[5])!); g.maximumSize = CGSize(width: w, height: w * 9 / 16)
  let im = try! g.copyCGImage(at: CMTime(seconds: Double(a[4])!, preferredTimescale: 600), actualTime: nil)
  try! NSBitmapImageRep(cgImage: im).representation(using: .jpeg, properties: [.compressionFactor: 0.82])!.write(to: URL(fileURLWithPath: a[3]))
} else if modo == "avance" {
  let desde = CMTime(seconds: Double(a[4])!, preferredTimescale: 600), hasta = CMTime(seconds: Double(a[5])!, preferredTimescale: 600)
  let r = try! AVAssetReader(asset: asset); r.timeRange = CMTimeRange(start: desde, end: hasta)
  let o = AVAssetReaderTrackOutput(track: pista, outputSettings: pixeles); r.add(o)
  let url = URL(fileURLWithPath: a[3]); try? FileManager.default.removeItem(at: url)
  let w = try! AVAssetWriter(outputURL: url, fileType: .mp4); w.shouldOptimizeForNetworkUse = true
  let v = video(Int(a[6])!, Int(a[7])! * 1000, 10); w.add(v); r.startReading(); w.startWriting(); w.startSession(atSourceTime: desde)
  pasar([(v, o)]) { _, k in k % 2 == 0 }
  w.finishWriting { fin.signal() }; fin.wait()
} else {
  let carpeta = URL(fileURLWithPath: a[3]); try! FileManager.default.createDirectory(at: carpeta, withIntermediateDirectories: true)
  let r = try! AVAssetReader(asset: asset), sonido = asset.tracks(withMediaType: .audio)[0]
  let vo = AVAssetReaderTrackOutput(track: pista, outputSettings: pixeles), so = AVAssetReaderTrackOutput(track: sonido, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM]); r.add(vo); r.add(so)
  let w = AVAssetWriter(contentType: UTType.mpeg4Movie); w.outputFileTypeProfile = .mpeg4AppleHLS; w.preferredOutputSegmentInterval = CMTime(seconds: 4, preferredTimescale: 1); w.initialSegmentStartTime = .zero
  let d = Trozos(carpeta); w.delegate = d
  let v = video(1920, 1_350_000, 4), s = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVNumberOfChannelsKey: 2, AVSampleRateKey: 44100, AVEncoderBitRateKey: 128000])
  w.add(v); w.add(s); r.startReading(); w.startWriting(); w.startSession(atSourceTime: .zero)
  pasar([(v, vo), (s, so)]) { _, _ in true }
  w.finishWriting { fin.signal() }; fin.wait()
  if w.status != .completed { print("ERROR", w.error as Any); exit(1) }
  let m3u8 = "#EXTM3U\n#EXT-X-VERSION:7\n#EXT-X-TARGETDURATION:\(Int(d.mayor.rounded(.up)))\n#EXT-X-MEDIA-SEQUENCE:1\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXT-X-INDEPENDENT-SEGMENTS\n#EXT-X-MAP:URI=\"inicio.mp4\"\n" + d.lista.joined(separator: "\n") + "\n#EXT-X-ENDLIST\n"
  try! m3u8.write(to: carpeta.appendingPathComponent("indice.m3u8"), atomically: true, encoding: .utf8)
  print(carpeta.lastPathComponent, d.n, "trozos")
}
