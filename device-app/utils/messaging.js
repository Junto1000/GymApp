import { MessageBuilder } from '@zos/ble'

export const messageBuilder = MessageBuilder({
  appId: 'com.gymapp.fitness',
  appDevicePort: 20,
  appSidePort: 0,
  ble: undefined
})

// Listen for responses from side service
messageBuilder.on('message', (buffer) => {
  try {
    const data = buffer2json(buffer)
    console.log('Received message from side service:', data)
    
    if (data.status === 'success') {
      console.log('Data synced successfully')
    } else {
      console.log('Sync failed:', data.message)
    }
  } catch (error) {
    console.log('Error parsing message:', error)
  }
})

// Helper function to convert buffer to JSON
function buffer2json(buffer) {
  try {
    const text = String.fromCharCode.apply(null, new Uint8Array(buffer))
    return JSON.parse(text)
  } catch (error) {
    console.log('Error converting buffer to JSON:', error)
    return {}
  }
}

// Helper function to convert JSON to buffer
function json2buffer(json) {
  const str = JSON.stringify(json)
  const buffer = new ArrayBuffer(str.length)
  const dataView = new Uint8Array(buffer)
  for (let i = 0; i < str.length; i++) {
    dataView[i] = str.charCodeAt(i)
  }
  return buffer
}

export { json2buffer, buffer2json }
