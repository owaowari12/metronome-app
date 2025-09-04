import React, { useState, useRef, useEffect } from 'react';

interface BPMEntry {
  id: number;
  value: number;
}

const Metronome: React.FC = () => {
  const [bpmList, setBpmList] = useState<BPMEntry[]>([{ id: 1, value: 120 }]);
  const [currentBpmIndex, setCurrentBpmIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContext = useRef<AudioContext | null>(null);
  const nextNoteTime = useRef<number>(0);
  const timerID = useRef<number | null>(null);

  // BPMの追加
  const addBpm = () => {
    const newId = Math.max(...bpmList.map(bpm => bpm.id)) + 1;
    setBpmList([...bpmList, { id: newId, value: 120 }]);
  };

  // BPMの削除
  const removeBpm = (id: number) => {
    if (bpmList.length > 1) {
      setBpmList(bpmList.filter(bpm => bpm.id !== id));
      if (currentBpmIndex >= bpmList.length - 1) {
        setCurrentBpmIndex(bpmList.length - 2);
      }
    }
  };

  // BPM値の更新
  const updateBpmValue = (id: number, newValue: number) => {
    setBpmList(bpmList.map(bpm => 
      bpm.id === id ? { ...bpm, value: Math.max(1, Math.min(300, newValue)) } : bpm
    ));
  };

  // 次のBPMへ
  const nextBpm = () => {
    setCurrentBpmIndex((prev) => (prev + 1) % bpmList.length);
  };

  // 前のBPMへ
  const previousBpm = () => {
    setCurrentBpmIndex((prev) => (prev - 1 + bpmList.length) % bpmList.length);
  };

  // メトロノーム音の生成
  const playClick = (time: number) => {
    if (!audioContext.current) return;

    const oscillator = audioContext.current.createOscillator();
    const gainNode = audioContext.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.current.destination);

    oscillator.frequency.value = 1000;
    gainNode.gain.value = 1;

    oscillator.start(time);
    oscillator.stop(time + 0.1);
  };

  // スケジューラー
  const scheduler = () => {
    if (!audioContext.current) return;

    while (nextNoteTime.current < audioContext.current.currentTime + 0.1) {
      playClick(nextNoteTime.current);
      const secondsPerBeat = 60.0 / bpmList[currentBpmIndex].value;
      nextNoteTime.current += secondsPerBeat;
    }
    timerID.current = window.setTimeout(scheduler, 25);
  };

  // 再生/停止の切り替え
  const togglePlay = () => {
    if (isPlaying) {
      if (timerID.current) clearTimeout(timerID.current);
      setIsPlaying(false);
    } else {
      if (!audioContext.current) {
        audioContext.current = new AudioContext();
      }
      nextNoteTime.current = audioContext.current.currentTime;
      setIsPlaying(true);
      scheduler();
    }
  };

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (timerID.current) clearTimeout(timerID.current);
    };
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">マルチBPMメトロノーム</h1>
      
      {/* BPMリスト */}
      <div className="space-y-4 mb-4">
        {bpmList.map((bpm, index) => (
          <div key={bpm.id} className="flex items-center space-x-2">
            <input
              type="number"
              value={bpm.value}
              onChange={(e) => updateBpmValue(bpm.id, parseInt(e.target.value))}
              className="border rounded px-2 py-1 w-20"
              min="1"
              max="300"
            />
            <span>BPM</span>
            {index === currentBpmIndex && <span className="text-green-500">現在</span>}
            <button
              onClick={() => removeBpm(bpm.id)}
              className="text-red-500 px-2"
            >
              削除
            </button>
          </div>
        ))}
      </div>

      {/* コントロールボタン */}
      <div className="space-x-2 mb-4">
        <button
          onClick={togglePlay}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {isPlaying ? '停止' : '開始'}
        </button>
        <button
          onClick={addBpm}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          BPM追加
        </button>
      </div>

      {/* ナビゲーションボタン */}
      <div className="space-x-2">
        <button
          onClick={previousBpm}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          前へ
        </button>
        <button
          onClick={nextBpm}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          次へ
        </button>
      </div>
    </div>
  );
};

export default Metronome;
