export function readFileAsBytes(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (!(result instanceof ArrayBuffer)) {
        reject(new Error('invalid file buffer'))
        return
      }
      resolve(new Uint8Array(result))
    }
    reader.onerror = () => reject(reader.error || new Error('file read failed'))
    reader.readAsArrayBuffer(file)
  })
}

export function readFileAsBase64(file) {
  return readFileAsBytes(file).then((bytes) => {
    let binary = ''
    const chunk = 0x8000
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
    }
    return btoa(binary)
  })
}

export function toDataURL(base64, mimeType) {
  return `data:${mimeType || 'application/octet-stream'};base64,${base64}`
}
