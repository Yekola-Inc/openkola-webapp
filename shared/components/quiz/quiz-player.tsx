"use client";

import { useState, useEffect } from "react";
import { Card, CardBody } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Progress } from "@heroui/progress";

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
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              selectedAnswers[currentQuestionIndex] === index
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedAnswers[currentQuestionIndex] === index
                  ? 'border-blue-500 bg-blue-500'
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
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              selectedAnswers[currentQuestionIndex] === index
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedAnswers[currentQuestionIndex] === index
                  ? 'border-blue-500 bg-blue-500'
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
        <Card className={`border-2 ${
          score >= 70 
            ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
            : 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
        }`}>
          <CardBody className="p-8 text-center">
            <div className="mb-6">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                score >= 70 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-orange-100 dark:bg-orange-900/30'
              }`}>
                <Icons.trophy className={`w-10 h-10 ${
                  score >= 70 ? 'text-green-600' : 'text-orange-600'
                }`} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {score >= 70 ? '🎉 Félicitations !' : '💪 Bon effort !'}
              </h3>
              <p className={`text-lg ${
                score >= 70 ? 'text-green-700 dark:text-green-300' : 'text-orange-700 dark:text-orange-300'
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
                <Button
                  variant="primary"
                  onClick={() => {
                    setCurrentQuestionIndex(0);
                    setSelectedAnswers(new Array(questions.length).fill(-1));
                    setShowResults(false);
                    setScore(0);
                  }}
                  startContent={<Icons.refresh className="w-4 h-4" />}
                >
                  Reprendre le quiz
                </Button>
              </div>
            ) : (
              <div className="bg-green-100 dark:bg-green-900/20 rounded-lg p-4">
                <p className="text-green-800 dark:text-green-200 font-medium">
                  Excellent travail ! Vous avez réussi ce quiz et pouvez passer à la suite.
                </p>
              </div>
            )}
          </CardBody>
        </Card>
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
        <Progress value={progress} className="max-w-md mx-auto" color="primary" />
      </div>

      {/* Question currentle */}
      <Card className="border border-gray-200 dark:border-gray-800 shadow-lg">
        <CardBody className="p-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 text-center">
            {currentQuestion.question}
          </h3>

          <div className="space-y-3">
            {renderQuestionOptions()}
          </div>
        </CardBody>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          startContent={<Icons.chevronLeft className="w-4 h-4" />}
        >
          Précédent
        </Button>

        <div className="flex items-center gap-2">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                index === currentQuestionIndex
                  ? 'bg-blue-600'
                  : selectedAnswers[index] !== -1
                  ? 'bg-green-500'
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {currentQuestion.hints && currentQuestion.hints.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHint(!showHint)}
              startContent={<Icons.lightBulb className="w-4 h-4" />}
            >
              Indice
            </Button>
          )}
          
          <Button
            variant={currentQuestionIndex === questions.length - 1 ? "primary" : "outline"}
            onClick={handleNext}
            disabled={!isAnswerValid()}
            endContent={
              currentQuestionIndex === questions.length - 1 ? (
                <Icons.check className="w-4 h-4" />
              ) : (
                <Icons.chevronRight className="w-4 h-4" />
              )
            }
          >
            {currentQuestionIndex === questions.length - 1 ? 'Terminer' : 'Suivant'}
          </Button>
        </div>
      </div>
    </div>
  );
}