
import { useEffect, useRef, useState } from 'react';

export const useSpeechRecognition = ({ 
  setTextInput, 
  setIsRecording, 
  isRecording,
  autoSubmitVoice = false,
  voiceSubmitDelay = 2,
  processWithAI = null
}) => {
  const [speechRecognitionAvailable, setSpeechRecognitionAvailable] = useState(false);
  const recognitionRef = useRef(null);
  const recognitionStartingRef = useRef(false);
  const recognitionActiveRef = useRef(false);
  const speechRecognitionListenerRef = useRef([]);

  // Ref per accedere allo stato corrente dei parametri dentro i listener/callback
  const paramsRef = useRef({ autoSubmitVoice, voiceSubmitDelay, processWithAI });
  useEffect(() => {
    paramsRef.current = { autoSubmitVoice, voiceSubmitDelay, processWithAI };
  }, [autoSubmitVoice, voiceSubmitDelay, processWithAI]);

  const appendRecognizedText = (result) => {
    const text = result?.value || result?.transcript || (Array.isArray(result?.matches) ? result.matches[0] : null);
    if (text) {
      const trimmed = text.trim();
      setTextInput((prev) => (prev ? prev + " " : "") + trimmed);
      return trimmed;
    }
    return null;
  };

  const lastTranscriptRef = useRef("");

  useEffect(() => {
    const initSpeechRecognition = async () => {
      try {
        if (
          window.Capacitor &&
          window.Capacitor.Plugins &&
          window.Capacitor.Plugins.SpeechRecognition
        ) {
          const speechPlugin = window.Capacitor.Plugins.SpeechRecognition;
          const availability = await speechPlugin.available();
          if (!availability || availability.available === false) {
            setSpeechRecognitionAvailable(false);
            return;
          }

          try {
            const partialHandle = await speechPlugin.addListener("partialResults", (result) => {
              appendRecognizedText(result);
            });

            const stateHandle = await speechPlugin.addListener("listeningState", (state) => {
              const started = state && state.status === "started";
              setIsRecording(Boolean(started));
            });

            speechRecognitionListenerRef.current = [partialHandle, stateHandle].filter(Boolean);
          } catch (listenerErr) {
            console.log("[DEBUG] Listener plugin non disponibili:", listenerErr);
          }

          setSpeechRecognitionAvailable(true);
          recognitionRef.current = "capacitor";
          return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          try {
            const recognition = new SpeechRecognition();
            recognition.lang = "it-IT";
            recognition.continuous = true;
            recognition.interimResults = false;
            recognition.onresult = (event) => {
              const text = event.results[event.results.length - 1][0].transcript;
              const trimmed = text.trim();
              setTextInput((prev) => {
                const next = (prev ? prev + " " : "") + trimmed;
                lastTranscriptRef.current = next;
                return next;
              });
            };
            recognition.onstart = () => {
              recognitionStartingRef.current = false;
              recognitionActiveRef.current = true;
              setIsRecording(true);
            };
            recognition.onerror = (event) => {
              recognitionStartingRef.current = false;
              recognitionActiveRef.current = false;
              setIsRecording(false);
            };
            recognition.onend = () => {
              recognitionStartingRef.current = false;
              recognitionActiveRef.current = false;
              setIsRecording(false);
              
              // Invio automatico se abilitato
              const { autoSubmitVoice, voiceSubmitDelay, processWithAI } = paramsRef.current;
              if (autoSubmitVoice && processWithAI && lastTranscriptRef.current) {
                const textToSend = lastTranscriptRef.current;
                lastTranscriptRef.current = ""; // Reset per sicurezza
                
                if (voiceSubmitDelay > 0) {
                  setTimeout(() => {
                    processWithAI(textToSend, { isVoice: true });
                  }, voiceSubmitDelay * 1000);
                } else {
                  processWithAI(textToSend, { isVoice: true });
                }
              }
            };
            recognitionRef.current = recognition;
            setSpeechRecognitionAvailable(true);
          } catch (err) {
            setSpeechRecognitionAvailable(false);
          }
        } else {
          setSpeechRecognitionAvailable(false);
        }
      } catch (err) {
        setSpeechRecognitionAvailable(false);
      }
    };

    initSpeechRecognition();
  }, [setTextInput, setIsRecording]);

  const toggleSpeechRecording = async () => {
    if (!recognitionRef.current) return;

    if (recognitionRef.current === "capacitor") {
      try {
        if (isRecording) {
          await window.Capacitor.Plugins.SpeechRecognition.stop();
          setIsRecording(false);
        } else {
          setIsRecording(true);
          try {
            const permissionState = await window.Capacitor.Plugins.SpeechRecognition.checkPermissions();
            const speechGranted = permissionState?.speechRecognition === "granted";
            const microphoneGranted = !("microphone" in (permissionState || {})) || permissionState?.microphone === "granted";

            if (!speechGranted || !microphoneGranted) {
              const requested = await window.Capacitor.Plugins.SpeechRecognition.requestPermissions();
              if (requested?.speechRecognition !== "granted") {
                setIsRecording(false);
                return;
              }
            }

            const result = await window.Capacitor.Plugins.SpeechRecognition.start({
              language: "it-IT",
              maxResults: 5,
              prompt: "Parla ora...",
              partialResults: false,
              popup: true,
            });

            const recognizedText = appendRecognizedText(result);
            
            // Invio automatico se abilitato per Capacitor
            const { autoSubmitVoice, voiceSubmitDelay, processWithAI } = paramsRef.current;
            if (autoSubmitVoice && processWithAI && recognizedText) {
              if (voiceSubmitDelay > 0) {
                setTimeout(() => {
                  processWithAI(recognizedText);
                }, voiceSubmitDelay * 1000);
              } else {
                processWithAI(recognizedText);
              }
            }
          } catch (speechErr) {
            console.error("[DEBUG] Errore durante il riconoscimento vocale:", speechErr);
          }
          setIsRecording(false);
        }
      } catch (err) {
        setIsRecording(false);
      }
      return;
    }

    if (recognitionActiveRef.current || recognitionStartingRef.current || isRecording) {
      recognitionRef.current.stop();
      return;
    }
    
    recognitionStartingRef.current = true;
    try {
      recognitionRef.current.start();
    } catch (err) {
      recognitionStartingRef.current = false;
    }
  };

  return { speechRecognitionAvailable, toggleSpeechRecording };
};
