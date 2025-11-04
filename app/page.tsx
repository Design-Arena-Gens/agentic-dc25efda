'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './page.module.css'

const SCENES = [
  {
    id: 1,
    duration: 20000,
    hindiText: "रात के अंधेरे में... एक पुराना हवेली खड़ा है। वीरान, भूला हुआ। लेकिन आज रात, कुछ जाग गया है।",
    englishSubtitle: "In the darkness of night... an old mansion stands. Deserted, forgotten. But tonight, something has awakened.",
    scene: 'oldHouse'
  },
  {
    id: 2,
    duration: 20000,
    hindiText: "एक कमरे में, एक पुरानी गुड़िया... उसकी आँखें बंद थीं। लेकिन अब... वो देख रही है।",
    englishSubtitle: "In a room, an old doll... her eyes were closed. But now... she is watching.",
    scene: 'eerieObject'
  },
  {
    id: 3,
    duration: 20000,
    hindiText: "सीढ़ियों पर कदमों की आवाज़... पास आ रही है। और फिर... वो दिखा। जो नहीं होना चाहिए था।",
    englishSubtitle: "Footsteps on the stairs... coming closer. And then... it appeared. What should not have been.",
    scene: 'presence'
  }
]

export default function HorrorShort() {
  const [currentScene, setCurrentScene] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showSubtitle, setShowSubtitle] = useState(false)
  const audioContextRef = useRef<AudioContext | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }, [])

  const playAmbientSound = (type: 'lowDrone' | 'heartbeat' | 'scrape') => {
    if (!audioContextRef.current) return

    const ctx = audioContextRef.current
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    if (type === 'lowDrone') {
      oscillator.frequency.value = 40
      oscillator.type = 'sine'
      gainNode.gain.value = 0.1
    } else if (type === 'heartbeat') {
      oscillator.frequency.value = 60
      oscillator.type = 'triangle'
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)
    } else if (type === 'scrape') {
      oscillator.frequency.value = 3000
      oscillator.type = 'sawtooth'
      gainNode.gain.value = 0.05
    }

    oscillator.start()
    oscillator.stop(ctx.currentTime + (type === 'heartbeat' ? 0.3 : 2))
  }

  const speakHindi = (text: string, onEnd: () => void) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'hi-IN'
      utterance.rate = 0.75
      utterance.pitch = 0.8
      utterance.volume = 1

      utterance.onend = onEnd

      utteranceRef.current = utterance
      window.speechSynthesis.speak(utterance)
    } else {
      setTimeout(onEnd, 8000)
    }
  }

  const startExperience = () => {
    setIsPlaying(true)
    setCurrentScene(0)
    playSequence(0)
  }

  const playSequence = (sceneIndex: number) => {
    if (sceneIndex >= SCENES.length) {
      setTimeout(() => {
        setIsPlaying(false)
        setCurrentScene(0)
      }, 2000)
      return
    }

    const scene = SCENES[sceneIndex]
    setCurrentScene(sceneIndex)
    setShowSubtitle(true)

    playAmbientSound('lowDrone')

    if (scene.scene === 'eerieObject') {
      setTimeout(() => playAmbientSound('scrape'), 5000)
    }

    if (scene.scene === 'presence') {
      const interval = setInterval(() => playAmbientSound('heartbeat'), 800)
      setTimeout(() => clearInterval(interval), scene.duration)
    }

    speakHindi(scene.hindiText, () => {})

    setTimeout(() => {
      setShowSubtitle(false)
      setTimeout(() => playSequence(sceneIndex + 1), 1000)
    }, scene.duration - 1000)
  }

  const scene = SCENES[currentScene]

  return (
    <>
      <div id="film-grain"></div>
      <main className={styles.main}>
        {!isPlaying ? (
          <div className={styles.startScreen}>
            <h1 className={styles.title}>अंधेरे में</h1>
            <p className={styles.subtitle}>IN THE DARKNESS</p>
            <button className={styles.startButton} onClick={startExperience}>
              ► EXPERIENCE
            </button>
            <p className={styles.warning}>⚠ Headphones recommended • Contains flashing imagery</p>
          </div>
        ) : (
          <>
            <div className={`${styles.sceneContainer} ${styles[scene.scene]}`}>
              {scene.scene === 'oldHouse' && (
                <div className={styles.oldHouse}>
                  <div className={styles.mansion}>
                    <div className={styles.window}></div>
                    <div className={styles.window}></div>
                    <div className={styles.flickerWindow}></div>
                    <div className={styles.window}></div>
                  </div>
                  <div className={styles.fog}></div>
                  <div className={styles.fog} style={{animationDelay: '3s'}}></div>
                </div>
              )}

              {scene.scene === 'eerieObject' && (
                <div className={styles.eerieObject}>
                  <div className={styles.hallway}>
                    <div className={styles.lampLight}></div>
                    <div className={styles.doll}>
                      <div className={styles.dollHead}></div>
                      <div className={styles.dollEyes}>
                        <div className={styles.eye}></div>
                        <div className={styles.eye}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {scene.scene === 'presence' && (
                <div className={styles.presence}>
                  <div className={styles.stairs}></div>
                  <div className={styles.shadowFigure}>
                    <div className={styles.glowingEyes}>
                      <div className={styles.glowEye}></div>
                      <div className={styles.glowEye}></div>
                    </div>
                  </div>
                </div>
              )}

              {scene.scene === 'presence' && currentScene === 2 && (
                <div className={styles.jumpScare}></div>
              )}
            </div>

            {showSubtitle && (
              <div className={styles.subtitleContainer}>
                <p className={styles.subtitle}>{scene.englishSubtitle}</p>
              </div>
            )}
          </>
        )}
      </main>
    </>
  )
}
