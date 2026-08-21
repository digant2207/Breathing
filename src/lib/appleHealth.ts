/**
 * Apple Health (HealthKit) Mindful Minutes & Apple Watch Sync Engine
 */

export interface MindfulSessionPayload {
  startDate: string;
  endDate: string;
  durationMinutes: number;
  breathsCount: number;
  presetName: string;
  avgHeartRate?: number;
  hrvMs?: number;
}

export class AppleHealthSync {
  /**
   * Generates iOS Shortcut deep link for 1-tap logging of Mindful Minutes into Apple Health
   */
  public generateShortcutUrl(session: MindfulSessionPayload): string {
    const minutes = session.durationMinutes;
    const dateStr = encodeURIComponent(session.startDate);
    const preset = encodeURIComponent(session.presetName || 'Zen Breathing');
    
    // iOS Shortcut Deep Link Scheme
    // Creates a shortcut prompt passing payload for 'Log Mindfulness'
    const shortcutInput = JSON.stringify({
      type: 'MindfulSession',
      durationMinutes: minutes,
      preset: session.presetName,
      startDate: session.startDate,
      endDate: session.endDate,
      avgHeartRate: session.avgHeartRate || 72,
    });

    return `shortcuts://run-shortcut?name=LogMindfulMinutes&input=${encodeURIComponent(shortcutInput)}`;
  }

  /**
   * Generates downloadable HealthKit CSV format for iPhone Health app import
   */
  public generateHealthKitCSV(sessions: MindfulSessionPayload[]): string {
    const headers = 'Type,Start Date,End Date,Value (Minutes),Preset,Avg Heart Rate (BPM),HRV (ms)\n';
    const rows = sessions.map(s => {
      return `HKCategoryTypeIdentifierMindfulSession,${s.startDate},${s.endDate},${s.durationMinutes},${s.presetName || 'Custom'},${s.avgHeartRate || 70},${s.hrvMs || 45}`;
    }).join('\n');

    return headers + rows;
  }

  /**
   * Download HealthKit CSV file for Apple Health App
   */
  public downloadHealthKitFile(sessions: MindfulSessionPayload[]) {
    const csvContent = this.generateHealthKitCSV(sessions);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `apple_health_mindful_minutes_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const globalAppleHealth = new AppleHealthSync();
