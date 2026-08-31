import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import IntroScreen from './components/IntroScreen.jsx';
import ProfileScreen from './components/ProfileScreen.jsx';
import SettingsScreen from './components/SettingsScreen.jsx';
import QuizScreen from './components/QuizScreen.jsx';
import ResultModal from './components/ResultModal.jsx';
import Loader from './components/Loader.jsx';
import { useTimer } from './hooks/useTimer.js';
import { useSound } from './hooks/useSound.js';
import { shuffleArray, shuffleQuestionOptions } from './utils/shuffle.js';
import * as api from './services/api.js';

const HS_KEY = 'ultimate_quiz_high_v2';

function formatCategoryLabel(key) {
  return key
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function App() {
  // --- Navigation ---
  const [screen, setScreen] = useState('intro'); // intro | profile | settings | quiz

  // --- Profile / settings ---
  const [profile, setProfile] = useState('student');
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('easy');
  const [qcount, setQcount] = useState(10);
  const [aiTopic, setAiTopic] = useState('');
  const [soundOn, setSoundOn] = useState(true);

  // --- High score (kept in localStorage, same key as the original app) ---
  const [highScore, setHighScore] = useState(() => {
    const v = parseInt(localStorage.getItem(HS_KEY), 10);
    return Number.isFinite(v) ? v : null;
  });

  // --- Active quiz run ---
  const [quiz, setQuiz] = useState([]);
  const [runId, setRunId] = useState(0);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timePerQ, setTimePerQ] = useState(15);
  const [quizMeta, setQuizMeta] = useState({ categoryKey: 'all', categoryLabel: 'All' });

  // --- Result modal ---
  const [resultOpen, setResultOpen] = useState(false);
  const [isNewHighScore, setIsNewHighScore] = useState(false);

  // --- AI generation loader ---
  const [loading, setLoading] = useState(false);
  const [loaderText, setLoaderText] = useState('');

  const playSound = useSound(soundOn);

  const currentQuestion = quiz[idx] || null;

  const shuffled = useMemo(() => {
    if (!currentQuestion) return { shuffledOptions: [], shuffledCorrectIndex: -1 };
    return shuffleQuestionOptions(currentQuestion);
  }, [currentQuestion]);

  function handleTimeUp() {
    // Guard against stray ticks firing outside an active quiz question
    // (e.g. before the very first quiz has started).
    if (screen !== 'quiz' || answered || !currentQuestion || resultOpen) return;

    setAnswered(true);
    setSelectedIndex(null);
    playSound('wrong');

    const finalAnswers = [
      ...answers,
      {
        questionId: currentQuestion._id,
        selectedIndex: null,
        correctIndex: shuffled.shuffledCorrectIndex,
        isCorrect: false,
      },
    ];
    setAnswers(finalAnswers);

    // Timeout on any question ends the whole quiz — same behaviour as the
    // original app's startTimer(), which called showResult() on expiry.
    finishQuiz(score, finalAnswers);
  }

  const { timeLeft } = useTimer(timePerQ, handleTimeUp, `${runId}-${idx}`);

  // Enter key advances to the next question, same as the original app.
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Enter' && screen === 'quiz' && !resultOpen && answered) {
        proceed();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, resultOpen, answered, idx, quiz, score, answers]);

  function handleApiError(message) {
    console.error(message);
    alert(`Error: ${message}`);
  }

  async function fetchCategories(p) {
    try {
      const res = await api.getCategories(p);
      setCategories(res.categories || []);
    } catch (err) {
      console.error(err);
      setCategories([]);
    }
  }

  // --- Navigation handlers ---
  function goGetStarted() {
    playSound('click');
    setScreen('profile');
  }

  function goBackToIntro() {
    playSound('click');
    setScreen('intro');
  }

  function selectProfile(p) {
    playSound('click');
    setProfile(p);
    setCategory('all');
    fetchCategories(p);
    setScreen('settings');
  }

  function goBackToProfile() {
    playSound('click');
    setScreen('profile');
  }

  function toggleSound() {
    setSoundOn((s) => !s);
    if (!soundOn) playSound('click');
  }

  // --- Quiz building / starting ---
  function startQuiz(pool, categoryKey, categoryLabel) {
    const shuffledPool = shuffleArray(pool);
    setQuiz(shuffledPool);
    setRunId((r) => r + 1);
    setIdx(0);
    setScore(0);
    setAnswered(false);
    setSelectedIndex(null);
    setAnswers([]);
    setResultOpen(false);
    const tpq = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 12 : 10;
    setTimePerQ(tpq);
    setQuizMeta({ categoryKey, categoryLabel });
    setScreen('quiz');
  }

  async function buildAndStartQuiz() {
    try {
      const res = await api.getQuestions({ profile, category, difficulty, count: qcount });
      let pool = res.questions || [];

      // Fallback, mirroring the original buildPool(): if a specific category
      // came up short, fill the remainder from the same category ignoring difficulty.
      if (pool.length < qcount && category !== 'all') {
        const fallbackRes = await api.getQuestions({
          profile,
          category,
          difficulty: 'hard', // 'hard' = no difficulty filter server-side
          count: qcount,
        });
        const existingIds = new Set(pool.map((q) => q._id));
        const filler = (fallbackRes.questions || [])
          .filter((q) => !existingIds.has(q._id))
          .slice(0, qcount - pool.length);
        pool = pool.concat(filler);
      }

      if (!pool.length) {
        handleApiError('No questions available for this selection. Try another category/difficulty.');
        return;
      }

      const categoryLabel = category === 'all' ? 'All (Mixed)' : formatCategoryLabel(category);
      startQuiz(pool, category, categoryLabel);
    } catch (err) {
      handleApiError(err.message || 'Failed to load questions.');
    }
  }

  async function startAIGeneratedQuiz() {
    if (!aiTopic || aiTopic.trim().length < 3) {
      handleApiError('Please enter a valid topic (at least 3 characters).');
      return;
    }

    setLoaderText(`Generating ${qcount} questions about "${aiTopic}"...`);
    setLoading(true);

    try {
      const res = await api.generateAIQuestions({ topic: aiTopic, difficulty, count: qcount, profile });
      startQuiz(res.questions || [], `ai:${aiTopic}`, `AI: ${aiTopic}`);
    } catch (err) {
      handleApiError(err.message || 'Could not generate AI quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleStart() {
    playSound('click');
    if (category === 'ai') startAIGeneratedQuiz();
    else buildAndStartQuiz();
  }

  // --- In-quiz handlers ---
  function choose(index) {
    if (answered || !currentQuestion) return;

    const isCorrect = index === shuffled.shuffledCorrectIndex;
    setAnswered(true);
    setSelectedIndex(index);

    if (isCorrect) setScore((s) => s + 1);
    playSound(isCorrect ? 'correct' : 'wrong');

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion._id,
        selectedIndex: index,
        correctIndex: shuffled.shuffledCorrectIndex,
        isCorrect,
      },
    ]);
  }

  function proceed() {
    playSound('click');
    if (idx + 1 >= quiz.length) {
      finishQuiz(score, answers);
    } else {
      setIdx((i) => i + 1);
      setAnswered(false);
      setSelectedIndex(null);
    }
  }

  function finishQuiz(finalScore, finalAnswers) {
    setResultOpen(true);

    const prevHS = highScore ?? 0;
    let newHS = false;
    if (Number.isNaN(prevHS) || finalScore > prevHS) {
      localStorage.setItem(HS_KEY, finalScore);
      setHighScore(finalScore);
      newHS = true;
    }
    setIsNewHighScore(newHS);

    // Best-effort persistence — a failed save shouldn't block the UI.
    api
      .submitQuizAttempt({
        playerName: 'Guest',
        profile,
        category: quizMeta.categoryKey,
        language: 'en-hi',
        difficulty,
        score: finalScore,
        totalQuestions: quiz.length,
        answers: finalAnswers,
      })
      .catch((err) => console.error('Could not save quiz attempt:', err.message));
  }

  function resetToSettings() {
    setResultOpen(false);
    setScreen('settings');
    playSound('click');
    setQuiz([]);
    setIdx(0);
    setAnswered(false);
    setSelectedIndex(null);
    setAnswers([]);
  }

  function quitQuiz() {
    playSound('click');
    setScreen('settings');
    setQuiz([]);
    setIdx(0);
    setAnswered(false);
    setSelectedIndex(null);
    setAnswers([]);
  }

  return (
    <>
      <Navbar />
      <main>
        <div className="quiz-container">
          {screen === 'intro' && <IntroScreen onGetStarted={goGetStarted} />}

          {screen === 'profile' && <ProfileScreen onSelectProfile={selectProfile} onBack={goBackToIntro} />}

          {screen === 'settings' && (
            <SettingsScreen
              categories={categories}
              category={category}
              setCategory={setCategory}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              qcount={qcount}
              setQcount={setQcount}
              aiTopic={aiTopic}
              setAiTopic={setAiTopic}
              soundOn={soundOn}
              onToggleSound={toggleSound}
              highScore={highScore}
              onStart={handleStart}
              onBack={goBackToProfile}
            />
          )}

          {screen === 'quiz' && currentQuestion && (
            <QuizScreen
              categoryLabel={quizMeta.categoryLabel}
              timeLeft={timeLeft}
              question={currentQuestion.question}
              options={shuffled.shuffledOptions}
              correctIndex={shuffled.shuffledCorrectIndex}
              selectedIndex={selectedIndex}
              answered={answered}
              onChoose={choose}
              onNext={proceed}
              onQuit={quitQuiz}
              progressPercent={quiz.length ? Math.round((idx / quiz.length) * 100) : 0}
            />
          )}
        </div>
      </main>

      <ResultModal
        open={resultOpen}
        score={score}
        total={quiz.length}
        isNewHighScore={isNewHighScore}
        onPlayAgain={resetToSettings}
        onClose={resetToSettings}
      />

      <Loader open={loading} text={loaderText} />

      <footer>© 2025 Ultimate Quiz App. All rights reserved.</footer>
    </>
  );
}
