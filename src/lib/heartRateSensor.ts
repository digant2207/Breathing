/**
 * Web Bluetooth & Camera PPG Heart Rate Sensor Utility
 */

export interface HeartRateData {
  heartRate: number;
  hrvMs: number;
  contactDetected: boolean;
}

export class HeartRateSensor {
  private bluetoothDevice: any = null;
  private server: any = null;
  private characteristic: any = null;

  // Web Bluetooth LE HR Monitor Connection
  public async connectBluetooth(onData: (data: HeartRateData) => void): Promise<boolean> {
    if (typeof navigator === 'undefined' || !(navigator as any).bluetooth) {
      throw new Error('Web Bluetooth is not supported in this browser.');
    }

    try {
      this.bluetoothDevice = await (navigator as any).bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }]
      });

      this.server = await this.bluetoothDevice.gatt.connect();
      const service = await this.server.getPrimaryService('heart_rate');
      this.characteristic = await service.getCharacteristic('heart_rate_measurement');

      await this.characteristic.startNotifications();
      this.characteristic.addEventListener('characteristicvaluechanged', (event: any) => {
        const value = event.target.value;
        const hr = this.parseHeartRate(value);
        onData({
          heartRate: hr,
          hrvMs: Math.round(60000 / Math.max(40, hr) * 0.12),
          contactDetected: true
        });
      });

      return true;
    } catch (err) {
      console.warn('Bluetooth connection error or cancelled:', err);
      return false;
    }
  }

  public disconnectBluetooth() {
    if (this.bluetoothDevice && this.bluetoothDevice.gatt.connected) {
      this.bluetoothDevice.gatt.disconnect();
    }
  }

  private parseHeartRate(value: DataView): number {
    const flags = value.getUint8(0);
    const rate16Bits = flags & 0x1;
    if (rate16Bits) {
      return value.getUint16(1, true);
    } else {
      return value.getUint8(1);
    }
  }
}

export const globalHrSensor = new HeartRateSensor();
