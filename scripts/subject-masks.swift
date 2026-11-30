// Writes a subject mask (grayscale PNG) for every PNG in a folder, using
// Vision's foreground instance segmentation (the "lift subject" model).
// Usage: swift scripts/subject-masks.swift <framesDir> <masksDir>
import Foundation
import Vision
import CoreImage

let args = CommandLine.arguments
let inDir = URL(fileURLWithPath: args[1])
let outDir = URL(fileURLWithPath: args[2])
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let ctx = CIContext()
let files = try FileManager.default.contentsOfDirectory(atPath: inDir.path).filter { $0.hasSuffix(".png") }.sorted()

for name in files {
  let url = inDir.appendingPathComponent(name)
  let handler = VNImageRequestHandler(url: url)
  let req = VNGenerateForegroundInstanceMaskRequest()
  try handler.perform([req])
  guard let obs = req.results?.first else { print("no subject", name); continue }
  let buf = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
  let ci = CIImage(cvPixelBuffer: buf)
  let out = outDir.appendingPathComponent(name)
  try ctx.writePNGRepresentation(of: ci, to: out, format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
}
print("done", files.count)
