// Encodes a movie that has an alpha channel (ProRes 4444) as HEVC with alpha,
// the only video with transparency Safari plays. Goes through AVFoundation:
// what ffmpeg's hevc_videotoolbox writes fails to decode in WebKit.
//
// Usage: swift encode-hevc-alpha.swift in.mov out.mov [bits per second]
import AVFoundation
import VideoToolbox

let args = CommandLine.arguments
guard args.count >= 3 else { fatalError("usage: encode-hevc-alpha.swift in.mov out.mov [bitrate]") }
let source = URL(fileURLWithPath: args[1])
let target = URL(fileURLWithPath: args[2])
let bitrate = args.count > 3 ? Int(args[3])! : 900_000

let asset = AVURLAsset(url: source)
let done = DispatchSemaphore(value: 0)

Task {
  let track = try await asset.loadTracks(withMediaType: .video)[0]
  let size = try await track.load(.naturalSize)

  let reader = try AVAssetReader(asset: asset)
  let output = AVAssetReaderTrackOutput(track: track, outputSettings: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  ])
  reader.add(output)

  try? FileManager.default.removeItem(at: target)
  let writer = try AVAssetWriter(outputURL: target, fileType: .mov)
  writer.shouldOptimizeForNetworkUse = true
  let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.hevcWithAlpha,
    AVVideoWidthKey: size.width,
    AVVideoHeightKey: size.height,
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: bitrate,
      kVTCompressionPropertyKey_TargetQualityForAlpha as String: 0.8,
    ],
  ])
  input.expectsMediaDataInRealTime = false
  writer.add(input)

  reader.startReading()
  writer.startWriting()
  writer.startSession(atSourceTime: .zero)

  while let sample = output.copyNextSampleBuffer() {
    while !input.isReadyForMoreMediaData { try await Task.sleep(nanoseconds: 2_000_000) }
    input.append(sample)
  }
  input.markAsFinished()
  await writer.finishWriting()
  if writer.status != .completed { fatalError("\(String(describing: writer.error))") }
  done.signal()
}
done.wait()
