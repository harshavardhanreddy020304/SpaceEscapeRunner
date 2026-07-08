import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;

const SHIP_WIDTH = 76;
const SHIP_HEIGHT = 70;

const ASTEROID_SIZE = 42;

const MOVE_DISTANCE = 25;
const FALL_SPEED = 6;

export default function HomeScreen() {
  const [score, setScore] = useState(0);

  const [highScore, setHighScore] = useState(0);

  const [gameStarted, setGameStarted] = useState(false);

  const [gameOver, setGameOver] = useState(false);

  const [shipX, setShipX] = useState(
    (SCREEN_WIDTH - SHIP_WIDTH) / 2
  );

  const [asteroidX, setAsteroidX] = useState(
    Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE)
  );

  const [asteroidY, setAsteroidY] = useState(0);

  const shipY = SCREEN_HEIGHT - 120 - SHIP_HEIGHT;

  useEffect(() => {
    const loadHighScore = async () => {
      const saved = await AsyncStorage.getItem("HIGH_SCORE");

      if (saved) {
        setHighScore(Number(saved));
      }
    };

    loadHighScore();
  }, []);

  const moveLeft = () => {
    if (!gameStarted || gameOver) return;

    setShipX((current) =>
      Math.max(0, current - MOVE_DISTANCE)
    );
  };

  const moveRight = () => {
    if (!gameStarted || gameOver) return;

    setShipX((current) =>
      Math.min(
        SCREEN_WIDTH - SHIP_WIDTH,
        current + MOVE_DISTANCE
      )
    );
  };

  const startGame = () => {
    setScore(0);

    setGameOver(false);

    setGameStarted(true);

    setShipX((SCREEN_WIDTH - SHIP_WIDTH) / 2);

    setAsteroidY(0);

    setAsteroidX(
      Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE)
    );
  };


  const restartGame = () => {
    startGame();
  };


  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const timer = setInterval(() => {
      setAsteroidY((currentY) => {
        const nextY = currentY + FALL_SPEED;

        const asteroidLeft = asteroidX;
        const asteroidRight = asteroidX + ASTEROID_SIZE;

        const asteroidTop = nextY;
        const asteroidBottom = nextY + ASTEROID_SIZE;

        const shipLeft = shipX;
        const shipRight = shipX + SHIP_WIDTH;

        const shipTop = shipY;
        const shipBottom = shipY + SHIP_HEIGHT;

        const collision =
          asteroidRight > shipLeft &&
          asteroidLeft < shipRight &&
          asteroidBottom > shipTop &&
          asteroidTop < shipBottom;

        if (collision) {
          if (score > highScore) {
            setHighScore(score);

            AsyncStorage.setItem(
              "HIGH_SCORE",
              score.toString()
            );
          }

          setGameOver(true);

          return currentY;
        }

        if (nextY > SCREEN_HEIGHT) {
          setScore((s) => s + 1);

          setAsteroidX(
            Math.random() *
            (SCREEN_WIDTH - ASTEROID_SIZE)
          );

          return 0;
        }

        return nextY;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [
    asteroidX,
    shipX,
    score,
    highScore,
    gameStarted,
    gameOver,
  ]);

  return (
    <LinearGradient
      colors={["#020617", "#0F172A", "#1E3A8A"]}
      style={styles.container}
    >

      <Text style={styles.title}>
        Space Escape Runner
      </Text>

      <View style={styles.scoreCard}>

        <Text style={styles.scoreTitle}>
          SCORE
        </Text>

        <Text style={styles.scoreValue}>
          {score}
        </Text>

        <Text style={styles.highScore}>
          High Score : {highScore}
        </Text>

      </View>

      {!gameStarted && (

        <Pressable
          style={styles.button}
          onPress={startGame}
        >

          <Text style={styles.buttonText}>
            Start Game
          </Text>

        </Pressable>

      )}

      {gameStarted && (

        <View
          style={[
            styles.asteroid,
            {
              left: asteroidX,
              top: asteroidY,
            },
          ]}
        >

          <View style={styles.crater} />

          <View style={styles.smallCrater} />

        </View>

      )}
      <View
        style={[
          styles.spaceship,
          {
            left: shipX,
          },
        ]}
      >

        <View style={styles.leftWing} />

        <View style={styles.shipBody}>

          <View style={styles.window} />

        </View>

        <View style={styles.rightWing} />

        <View style={styles.engine} />

        <View style={styles.flame} />

      </View>
      {gameStarted && !gameOver && (

        <View style={styles.controls}>

          <Pressable
            style={styles.controlButton}
            onPress={moveLeft}
          >

            <Text style={styles.buttonText}>
              Move Left
            </Text>

          </Pressable>

          <Pressable
            style={styles.controlButton}
            onPress={moveRight}
          >

            <Text style={styles.buttonText}>
              Move Right
            </Text>

          </Pressable>

        </View>

      )}
      {gameOver && (

        <View style={styles.gameOverBox}>

          <Text style={styles.gameOver}>
            💥 GAME OVER
          </Text>

          <Text style={styles.finalScore}>
            Final Score
          </Text>

          <Text style={styles.scoreValue}>
            {score}
          </Text>

          <Pressable
            style={styles.restartButton}
            onPress={restartGame}
          >

            <Text style={styles.buttonText}>
              Play Again
            </Text>

          </Pressable>

        </View>

      )}

    </LinearGradient>

  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: 60,
  },

  title: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 20,
  },

  scoreCard: {
    width: 220,
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    marginBottom: 30,

    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 8,
  },

  scoreTitle: {
    color: "#94A3B8",
    fontSize: 16,
    letterSpacing: 1,
  },

  scoreValue: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 5,
  },

  highScore: {
    marginTop: 10,
    fontSize: 18,
    color: "#FACC15",
    fontWeight: "600",
  },

  button: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 16,

    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },

  spaceship: {
    position: "absolute",
    bottom: 110,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  shipBody: {
    width: 36,
    height: 70,
    backgroundColor: "#E5E7EB",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  window: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#38BDF8",
  },

  leftWing: {
    width: 20,
    height: 34,
    backgroundColor: "#60A5FA",
    marginRight: 2,
    borderTopLeftRadius: 16,
  },

  rightWing: {
    width: 20,
    height: 34,
    backgroundColor: "#60A5FA",
    marginLeft: 2,
    borderTopRightRadius: 16,
  },

  engine: {
    position: "absolute",
    bottom: -4,
    left: 30,
    width: 12,
    height: 8,
    backgroundColor: "#94A3B8",
  },

  flame: {
    position: "absolute",
    bottom: -18,
    left: 31,
    width: 10,
    height: 18,
    borderRadius: 5,
    backgroundColor: "#FB923C",
  },

  asteroid: {
    position: "absolute",
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    borderRadius: ASTEROID_SIZE / 2,
    backgroundColor: "#7C5A35",
    justifyContent: "center",
    alignItems: "center",
  },

  crater: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#5B4630",
  },

  smallCrater: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#4B3825",
  },

  controls: {
    position: "absolute",
    bottom: 20,
    flexDirection: "row",
    gap: 20,
  },

  controlButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 18,

    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 8,
  },

  gameOverBox: {
    position: "absolute",
    top: "35%",
    backgroundColor: "#1E293B",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },

    elevation: 10,
  },

  gameOver: {
    color: "#EF4444",
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: 10,
  },

  finalScore: {
    color: "#FFFFFF",
    fontSize: 22,
    marginBottom: 10,
  },

  restartButton: {
    marginTop: 20,
    backgroundColor: "#22C55E",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 14,
  },
});
