"use client";

import { useState, useEffect } from "react";
import { Icons } from "@/shared/components/icons";

interface QuizQuestion {
  id: string;
  question: string;
  type: "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "TRUE_FALSE" | "DRAG_DROP" | "ORDER";
  options: string[];
  correctAnswer: number | number[]; // Single number for single choice, array for multiple choice
  explanation?: string;
  image?: string;
  audio?: string;
  hints?: string[];
  timeLimit?: number; // in seconds
  weight?: number; // for scoring
}

interface QuizPlayerProps {
  lessonId: string;
  onComplete: (passed: boolean, score: number) => void;
}

export function QuizPlayer({ lessonId, onComplete }: QuizPlayerProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | number[])[]>([]);
  const [draggedItems, setDraggedItems] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Demo questions - to be replaced by API call
  const demoQuestions: QuizQuestion[] = [
    {
      id: "1",
      type: "SINGLE_CHOICE",
      question: "Comment dit-on 'Bonjour' en bambara ?",
      options: ["I ni ce", "A ni ce", "An ni ce", "N ni ce"],
      correctAnswer: 0,
      explanation: "'I ni ce' est la salutation standard en bambara, signifiant 'Bonjour' ou 'Salut'.",
      hints: ["C'est une salutation très courante", "Commence par 'I'"]
    },
    {
      id: "2",
      type: "SINGLE_CHOICE",
      question: "Quelle est la réponse appropriée à 'I ni ce' ?",
      options: ["Merci", "I ni ce", "Au revoir", "Bonsoir"],
      correctAnswer: 1,
      explanation: "On répond à 'I ni ce' par 'I ni ce' également, c'est un échange de salutations."
    },
    {
      id: "3",
      type: "MULTIPLE_CHOICE",
      question: "Sélectionnez toutes les expressions de politesse en bambara :",
      options: ["I ka kɛnɛ (Merci)", "I ni ce (Bonjour)", "Ka ta (Au revoir)", "Hello (Bonjour)"],
      correctAnswer: [0, 1, 2],
      explanation: "Toutes les expressions bambara sont correctes. 'Hello' est un mot anglais."
    },
    {
      id: "4",
      type: "TRUE_FALSE",
      question: "En bambara, 'I ka kɛnɛ' signifie littéralement 'c'est bon'.",
      options: ["Vrai", "Faux"],
      correctAnswer: 0,
      explanation: "C'est exact ! 'I ka kɛnɛ' signifie littéralement 'c'est bon' et s'utilise pour dire merci."
    },
    {
      id: "5",
      type: "ORDER",
      question: "Ordonnez ces mots pour former une phrase correcte en bambara :",
      options: ["ni", "I", "baara", "ka"],
      correctAnswer: [1, 0, 3, 2], // I ni ka baara (Bonjour, comment allez-vous?)
      explanation: "La phrase correcte est 'I ni ka baara' qui signifie 'Comment allez-vous ?'."
    }
  ];

  useEffect(() => {
    // Simuler le chargement des questions
    setTimeout(() => {
      setQuestions(demoQuestions);
      setSelectedAnswers(new Array(demoQuestions.length).fill(null));
      setIsLoading(false);
    }, 500);
  }, [lessonId]);

  const handleAnswerSelect = (answerIndex: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    const newAnswers = [...selectedAnswers];
    
    if (currentQuestion.type === "MULTIPLE_CHOICE") {
      const currentSelections = (newAnswers[currentQuestionIndex] as number[]) || [];
      const isSelected = currentSelections.includes(answerIndex);
      
      if (isSelected) {
        newAnswers[currentQuestionIndex] = currentSelections.filter(i => i !== answerIndex);
      } else {
        newAnswers[currentQuestionIndex] = [...currentSelections, answerIndex];
      }
    } else {
      newAnswers[currentQuestionIndex] = answerIndex;
    }
    
    setSelectedAnswers(newAnswers);
  };

  const handleOrderChange = (newOrder: number[]) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = newOrder;
    setSelectedAnswers(newAnswers);
  };

  const isAnswerSelected = (answerIndex: number): boolean => {
    const currentAnswer = selectedAnswers[currentQuestionIndex];
    const currentQuestion = questions[currentQuestionIndex];
    
    if (!currentAnswer) return false;
    
    if (currentQuestion.type === "MULTIPLE_CHOICE") {
      return (currentAnswer as number[]).includes(answerIndex);
    }
    
    return currentAnswer === answerIndex;
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleFinish = () => {
    let correctCount = 0;
    questions.forEach((question, index) => {
      const userAnswer = selectedAnswers[index];
      const correctAnswer = question.correctAnswer;
      
      if (question.type === "MULTIPLE_CHOICE") {
        const userSelections = userAnswer as number[] || [];
        const correctSelections = correctAnswer as number[];
        
        if (userSelections.length === correctSelections.length &&
            userSelections.every(ans => correctSelections.includes(ans))) {
          correctCount += question.weight || 1;
        }
      } else if (question.type === "ORDER") {
        const userOrder = userAnswer as number[] || [];
        const correctOrder = correctAnswer as number[];
        
        if (JSON.stringify(userOrder) === JSON.stringify(correctOrder)) {
          correctCount += question.weight || 1;
        }
      } else {
        if (userAnswer === correctAnswer) {
          correctCount += question.weight || 1;
        }
      }
    });

    const finalScore = Math.round((correctCount / questions.length) * 100);
    setScore(finalScore);
    setShowResults(true);
    
    const passed = finalScore >= 70; // Passing threshold at 70%
    onComplete(passed, finalScore);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const isAnswerValid = () => {
    return selectedAnswers[currentQuestionIndex] !== -1;
  };

  const renderQuestionOptions = () => {
    if (!currentQuestion) return null;

    switch (currentQuestion.type) {
      case "SINGLE_CHOICE":
      case "MULTIPLE_CHOICE":
        return currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(index)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all cursor-pointer ${
              selectedAnswers[currentQuestionIndex] === index
                ? 'border-ai bg-ai/5'
                : 'border-gray-200 dark:border-gray-700 hover:border-ai/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedAnswers[currentQuestionIndex] === index
                  ? 'border-ai bg-ai'
                  : 'border-gray-400'
              }`}>
                {selectedAnswers[currentQuestionIndex] === index && (
                  <Icons.check className="w-3 h-3 text-white" />
                )}
              </div>
              <span className="text-gray-900 dark:text-white">{option}</span>
            </div>
          </button>
        ));
      
      case "TRUE_FALSE":
        return ["Vrai", "Faux"].map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(index)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all cursor-pointer ${
              selectedAnswers[currentQuestionIndex] === index
                ? 'border-ai bg-ai/5'
                : 'border-gray-200 dark:border-gray-700 hover:border-ai/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedAnswers[currentQuestionIndex] === index
                  ? 'border-ai bg-ai'
                  : 'border-gray-400'
              }`}>
                {selectedAnswers[currentQuestionIndex] === index && (
                  <Icons.check className="w-3 h-3 text-white" />
                )}
              </div>
              <span className="text-gray-900 dark:text-white">{option}</span>
            </div>
          </button>
        ));
      
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement du quiz...</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className={`rounded-xl p-8 text-center ${
          score >= 70 
            ? 'bg-ai/5 border border-ai/20' 
            : 'bg-accent/5 border border-accent/20'
        }`}>
          <div className="mb-6">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
              score >= 70 ? 'bg-ai/20' : 'bg-accent/20'
            }`}>
              <Icons.trophy className={`w-10 h-10 ${
                score >= 70 ? 'text-ai' : 'text-accent'
              }`} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {score >= 70 ? '🎉 Félicitations !' : '💪 Bon effort !'}
            </h3>
            <p className={`text-lg font-semibold ${
              score >= 70 ? 'text-ai' : 'text-accent'
            }`}>
              Votre score : {score}%
            </p>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Bonnes réponses</span>
              <span className="font-semibold">{selectedAnswers.filter((answer, index) => answer === questions[index].correctAnswer).length} / {questions.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Seuil de réussite</span>
              <span className="font-semibold">70%</span>
            </div>
          </div>

          {score < 70 ? (
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Vous pouvez reprendre le quiz pour améliorer votre score.
              </p>
              <button
                onClick={() => {
                  setCurrentQuestionIndex(0);
                  setSelectedAnswers(new Array(questions.length).fill(-1));
                  setShowResults(false);
                  setScore(0);
                }}
                className="w-12 h-12 bg-ai text-white rounded-lg hover:bg-ai/80 transition-colors flex items-center justify-center"
                title="Reprendre le quiz"
              >
                <Icons.refresh className="w-6 h-6" />
              </button>
            </div>
          ) : (
            <div className="bg-ai/10 rounded-lg p-4">
              <p className="text-ai font-medium">
                Excellent travail ! Vous avez réussi ce quiz et pouvez passer à la suite.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="text-center p-8">
        <Icons.alertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Aucune question disponible pour ce quiz.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header du quiz */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Icons.target className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Quiz - Question {currentQuestionIndex + 1} sur {questions.length}
          </h2>
        </div>
        <div className="w-full max-w-md mx-auto bg-gray-200 dark:bg-gray-800 rounded-full h-2">
          <div 
            className="h-2 bg-ai rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question currentle */}
      <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl p-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 text-center">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {renderQuestionOptions()}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="w-10 h-10 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title="Question précédente"
        >
          <Icons.chevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                index === currentQuestionIndex
                  ? 'bg-ai'
                  : selectedAnswers[index] !== -1
                  ? 'bg-accent'
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {currentQuestion.hints && currentQuestion.hints.length > 0 && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="w-10 h-10 text-gray-600 dark:text-gray-400 hover:text-ai hover:bg-ai/5 rounded-lg transition-colors flex items-center justify-center"
              title="Afficher l'indice"
            >
              <Icons.lightBulb className="w-5 h-5" />
            </button>
          )}
          
          <button
            onClick={handleNext}
            disabled={!isAnswerValid()}
            className={`w-10 h-10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${
              currentQuestionIndex === questions.length - 1
                ? 'bg-ai text-white hover:bg-ai/80'
                : 'border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900'
            }`}
            title={currentQuestionIndex === questions.length - 1 ? 'Terminer le quiz' : 'Question suivante'}
          >
            {currentQuestionIndex === questions.length - 1 ? (
              <Icons.check className="w-5 h-5" />
            ) : (
              <Icons.chevronRight className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}