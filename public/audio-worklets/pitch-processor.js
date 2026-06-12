class PitchProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super()
    const processorOptions = options?.processorOptions ?? {}
    this.bufferSize = processorOptions.bufferSize ?? 8192
    this.hopSize = processorOptions.hopSize ?? 2048
    this.frameIntervalMs = processorOptions.frameIntervalMs ?? 150
    this.ring = new Float32Array(this.bufferSize)
    this.writePos = 0
    this.samplesSinceHop = 0
    this.lastMessage = 0
  }

  process(inputs) {
    const input = inputs[0]?.[0]
    if (!input) {
      return true
    }

    for (let i = 0; i < input.length; i++) {
      this.ring[this.writePos] = input[i]
      this.writePos = (this.writePos + 1) % this.bufferSize
      this.samplesSinceHop += 1

      if (this.samplesSinceHop >= this.hopSize) {
        this.samplesSinceHop = 0
        const now = currentTime * 1000

        if (now - this.lastMessage >= this.frameIntervalMs) {
          this.lastMessage = now

          const ordered = new Float32Array(this.bufferSize)
          for (let j = 0; j < this.bufferSize; j++) {
            ordered[j] = this.ring[(this.writePos + j) % this.bufferSize]
          }

          let sumSquares = 0
          for (let j = 0; j < ordered.length; j++) {
            sumSquares += ordered[j] * ordered[j]
          }
          const rms = Math.sqrt(sumSquares / ordered.length)

          this.port.postMessage({ samples: ordered, rms })
        }
      }
    }

    return true
  }
}

registerProcessor("pitch-processor", PitchProcessor)
