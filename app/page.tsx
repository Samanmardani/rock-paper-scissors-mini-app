"use client";

import {
  useMiniKit,
  useAddFrame,
  useOpenUrl,
} from "@coinbase/onchainkit/minikit";
import {
  Name,
  Identity,
  Address,
  Avatar,
  EthBalance,
} from "@coinbase/onchainkit/identity";
import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from "@coinbase/onchainkit/wallet";
import { useEffect, useMemo, useState, useCallback } from "react";
import { Button } from "./components/DemoComponents";
import { Icon } from "./components/DemoComponents";

type Choice = "rock" | "paper" | "scissors";
type GameResult = "win" | "lose" | "tie";

export default function App() {
  const { setFrameReady, isFrameReady, context } = useMiniKit();
  const [frameAdded, setFrameAdded] = useState(false);
  
  // Game state
  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null);
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [gameHistory, setGameHistory] = useState<Array<{
    player: Choice;
    computer: Choice;
    result: GameResult;
    timestamp: number;
  }>>([]);

  const addFrame = useAddFrame();
  const openUrl = useOpenUrl();

  useEffect(() => {
    if (!isFrameReady) {
      setFrameReady();
    }
  }, [setFrameReady, isFrameReady]);

  const handleAddFrame = useCallback(async () => {
    const frameAdded = await addFrame();
    setFrameAdded(Boolean(frameAdded));
  }, [addFrame]);

  const saveFrameButton = useMemo(() => {
    if (context && !context.client.added) {
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleAddFrame}
          className="text-[var(--app-accent)] p-4"
          icon={<Icon name="plus" size="sm" />}
        >
          Save Frame
        </Button>
      );
    }

    if (frameAdded) {
      return (
        <div className="flex items-center space-x-1 text-sm font-medium text-[#0052FF] animate-fade-out">
          <Icon name="check" size="sm" className="text-[#0052FF]" />
          <span>Saved</span>
        </div>
      );
    }

    return null;
  }, [context, frameAdded, handleAddFrame]);

  const playGame = useCallback((playerChoice: Choice) => {
    const choices: Choice[] = ["rock", "paper", "scissors"];
    const computerChoice = choices[Math.floor(Math.random() * choices.length)];
    
    let result: GameResult;
    if (playerChoice === computerChoice) {
      result = "tie";
    } else if (
      (playerChoice === "rock" && computerChoice === "scissors") ||
      (playerChoice === "paper" && computerChoice === "rock") ||
      (playerChoice === "scissors" && computerChoice === "paper")
    ) {
      result = "win";
    } else {
      result = "lose";
    }

    setPlayerChoice(playerChoice);
    setComputerChoice(computerChoice);
    setGameResult(result);

    // Add to game history
    setGameHistory(prev => [{
      player: playerChoice,
      computer: computerChoice,
      result,
      timestamp: Date.now()
    }, ...prev.slice(0, 9)]); // Keep last 10 games
  }, []);

  const resetGame = useCallback(() => {
    setPlayerChoice(null);
    setComputerChoice(null);
    setGameResult(null);
  }, []);

  const getResultText = (result: GameResult) => {
    switch (result) {
      case "win": return "You win!";
      case "lose": return "You lose!";
      case "tie": return "Tie!";
      default: return "";
    }
  };

  const getResultColor = (result: GameResult) => {
    switch (result) {
      case "win": return "text-green-500";
      case "lose": return "text-red-500";
      case "tie": return "text-yellow-500";
      default: return "";
    }
  };

  const getChoiceEmoji = (choice: Choice) => {
    switch (choice) {
      case "rock": return "🪨";
      case "paper": return "📄";
      case "scissors": return "✂️";
      default: return "";
    }
  };

  return (
    <div className="flex flex-col min-h-screen font-sans text-[var(--app-foreground)] mini-app-theme from-[var(--app-background)] to-[var(--app-gray)]">
      <div className="w-full max-w-md mx-auto px-4 py-3">
        <header className="flex justify-between items-center mb-3 h-11">
          <div>
            <div className="flex items-center space-x-2">
              <Wallet className="z-10">
                <ConnectWallet>
                  <Name className="text-inherit" />
                </ConnectWallet>
                <WalletDropdown>
                  <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
                    <Avatar />
                    <Name />
                    <Address />
                    <EthBalance />
                  </Identity>
                  <WalletDropdownDisconnect />
                </WalletDropdown>
              </Wallet>
            </div>
          </div>
          <div>{saveFrameButton}</div>
        </header>

        <main className="flex-1 space-y-6">
          {/* Game Title */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-[var(--app-foreground)] mb-2">
              Rock Paper Scissors
            </h1>
            <p className="text-[var(--app-foreground-muted)]">
              Choose your weapon and challenge the computer!
            </p>
          </div>

          {/* Game Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant="outline"
              size="lg"
              onClick={() => playGame("rock")}
              className="h-20 text-lg font-semibold"
            >
              🪨 Rock
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => playGame("paper")}
              className="h-20 text-lg font-semibold"
            >
              📄 Paper
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => playGame("scissors")}
              className="h-20 text-lg font-semibold"
            >
              ✂️ Scissors
            </Button>
          </div>

          {/* Game Result */}
          {gameResult && (
            <div className="bg-[var(--app-card-bg)] backdrop-blur-md rounded-xl shadow-lg border border-[var(--app-card-border)] p-6 text-center">
              <h2 className="text-xl font-semibold mb-4">Game Result</h2>
              
              <div className="flex justify-center items-center space-x-8 mb-4">
                <div className="text-center">
                  <div className="text-4xl mb-2">{getChoiceEmoji(playerChoice!)}</div>
                  <div className="text-sm text-[var(--app-foreground-muted)]">Your Choice</div>
                </div>
                <div className="text-2xl text-[var(--app-foreground-muted)]">VS</div>
                <div className="text-center">
                  <div className="text-4xl mb-2">{getChoiceEmoji(computerChoice!)}</div>
                  <div className="text-sm text-[var(--app-foreground-muted)]">Computer</div>
                </div>
              </div>
              
              <div className={`text-2xl font-bold mb-4 ${getResultColor(gameResult)}`}>
                {getResultText(gameResult)}
              </div>
              
              <Button
                variant="primary"
                onClick={resetGame}
                className="w-full"
              >
                Play Again
              </Button>
            </div>
          )}

          {/* Game History */}
          {gameHistory.length > 0 && (
            <div className="bg-[var(--app-card-bg)] backdrop-blur-md rounded-xl shadow-lg border border-[var(--app-card-border)] p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Games</h3>
              <div className="space-y-2">
                {gameHistory.map((game, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <span>{getChoiceEmoji(game.player)}</span>
                      <span className="text-[var(--app-foreground-muted)]">vs</span>
                      <span>{getChoiceEmoji(game.computer)}</span>
                    </div>
                    <span className={`font-medium ${getResultColor(game.result)}`}>
                      {getResultText(game.result)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        <footer className="mt-2 pt-4 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-[var(--ock-text-foreground-muted)] text-xs"
            onClick={() => openUrl("https://base.org/builders/minikit")}
          >
            Built on Base with MiniKit
          </Button>
        </footer>
      </div>
    </div>
  );
}