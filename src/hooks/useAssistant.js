import { useEffect } from 'react';
import { App } from '@capacitor/app';

export const useAssistant = ({ 
  speak, 
  toggleSpeechRecording, 
  voiceEnabled 
}) => {
  useEffect(() => {
    const handleUrl = (url) => {
      console.log("[DEBUG] Assistant Intent URL:", url);
      try {
        const urlObj = new URL(url);
        
        // it.sobrino.rita://app/voice
        const featureParam = urlObj.searchParams.get('feature');

        if (featureParam === 'voice') {
          toggleSpeechRecording();
        }
      } catch (e) {
        console.error("[DEBUG] Errore parsing Assistant URL:", e);
      }
    };

    const setupListeners = async () => {
      const sub = await App.addListener('appUrlOpen', (data) => {
        handleUrl(data.url);
      });

      const result = await App.getLaunchUrl();
      if (result && result.url) {
        handleUrl(result.url);
      }

      return sub;
    };

    const subPromise = setupListeners();

    return () => {
      subPromise.then(sub => sub.remove());
    };
  }, [speak, toggleSpeechRecording, voiceEnabled]);
};
