
import { useEffect, useState } from 'react';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export const useTextToSpeech = () => {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    const checkSupport = async () => {
      try {
        if (window.Capacitor && window.Capacitor.isPluginAvailable('TextToSpeech')) {
          setSupported(true);
        }
      } catch (e) {
        setSupported(false);
      }
    };
    checkSupport();
  }, []);

  const speak = async (text, language = 'it-IT') => {
    if (!text) return;
    try {
      if (window.Capacitor && window.Capacitor.isPluginAvailable('TextToSpeech')) {
        await TextToSpeech.speak({
          text,
          lang: language,
          rate: 1.0,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        });
      } else if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Error in TextToSpeech:', error);
    }
  };

  const stop = async () => {
    try {
      if (window.Capacitor && window.Capacitor.isPluginAvailable('TextToSpeech')) {
        await TextToSpeech.stop();
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (error) {
      console.error('Error stopping TextToSpeech:', error);
    }
  };

  return { speak, stop, supported };
};
