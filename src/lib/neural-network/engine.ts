export type ActivationType = 'relu' | 'sigmoid' | 'tanh' | 'softmax' | 'linear';
export type LossType = 'mse' | 'cross-entropy';

export interface NetworkConfig {
  inputSize: number;
  hiddenSizes: number[];
  outputSize: number;
  hiddenActivation: ActivationType;
  outputActivation: ActivationType;
  lossFunction: LossType;
}

export interface LayerState {
  z: number[]; // Weighted input sums
  a: number[]; // Activation values
}

export interface InspectionSnapshot {
  inputs: number[];
  targets: number[];
  activations: number[][]; // Activations per layer: [inputLayer, hidden1, ..., outputLayer]
  zValues: number[][];    // Raw z values per hidden/output layer
  weights: number[][][];  // W[layerIndex][toNeuron][fromNeuron]
  biases: number[][];     // b[layerIndex][toNeuron]
  gradientsW?: number[][][]; // dL/dW for each weight
  gradientsB?: number[][];   // dL/db for each bias
  loss: number;
  prediction: number[];
}

// Mathematical Helper Functions
export function activate(x: number, type: ActivationType): number {
  switch (type) {
    case 'relu':
      return Math.max(0, x);
    case 'sigmoid':
      return 1 / (1 + Math.exp(-Math.max(-50, Math.min(50, x))));
    case 'tanh':
      return Math.tanh(x);
    case 'softmax':
      return x; // Handled array-wide
    default:
      return x;
  }
}

export function activateDerivative(a: number, type: ActivationType): number {
  switch (type) {
    case 'relu':
      return a > 0 ? 1 : 0;
    case 'sigmoid':
      return a * (1 - a);
    case 'tanh':
      return 1 - a * a;
    case 'softmax':
      return 1; // Combined softmax derivative handled in backprop
    default:
      return 1;
  }
}

export function softmaxArray(arr: number[]): number[] {
  const max = Math.max(...arr);
  const exps = arr.map((v) => Math.exp(Math.max(-50, Math.min(50, v - max))));
  const sum = exps.reduce((acc, curr) => acc + curr, 0) || 1;
  return exps.map((v) => v / sum);
}

export class NeuralNetwork {
  config: NetworkConfig;
  layerSizes: number[];
  weights: number[][][]; // W[layer][toNeuron][fromNeuron]
  biases: number[][];    // b[layer][toNeuron]

  // Last forward pass cache
  lastActivations: number[][] = [];
  lastZValues: number[][] = [];
  lastGradientsW: number[][][] = [];
  lastGradientsB: number[][] = [];

  constructor(config: NetworkConfig) {
    this.config = config;
    this.layerSizes = [config.inputSize, ...config.hiddenSizes, config.outputSize];
    this.weights = [];
    this.biases = [];
    this.initializeWeights();
  }

  // Initialize weights using He (for ReLU) or Xavier (for Sigmoid/Tanh) initialization
  initializeWeights() {
    this.weights = [];
    this.biases = [];

    for (let l = 0; l < this.layerSizes.length - 1; l++) {
      const fanIn = this.layerSizes[l];
      const fanOut = this.layerSizes[l + 1];
      const isRelu = (l < this.layerSizes.length - 2 ? this.config.hiddenActivation : this.config.outputActivation) === 'relu';
      const stdDev = isRelu ? Math.sqrt(2 / fanIn) : Math.sqrt(1 / fanIn);

      const layerW: number[][] = [];
      const layerB: number[] = [];

      for (let j = 0; j < fanOut; j++) {
        const neuronW: number[] = [];
        for (let i = 0; i < fanIn; i++) {
          // Gaussian random sample using Box-Muller transform
          const u1 = Math.random() || 0.0001;
          const u2 = Math.random() || 0.0001;
          const randGaussian = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
          neuronW.push(randGaussian * stdDev);
        }
        layerW.push(neuronW);
        layerB.push(0.01); // Small non-zero initial bias
      }

      this.weights.push(layerW);
      this.biases.push(layerB);
    }
  }

  // Forward Pass
  forward(input: number[]): { activations: number[][]; zValues: number[][] } {
    const activations: number[][] = [input.slice()];
    const zValues: number[][] = [];

    let currentA = input.slice();

    for (let l = 0; l < this.weights.length; l++) {
      const W = this.weights[l];
      const b = this.biases[l];
      const isOutputLayer = l === this.weights.length - 1;
      const actType = isOutputLayer ? this.config.outputActivation : this.config.hiddenActivation;

      const nextZ: number[] = [];
      const nextA: number[] = [];

      for (let j = 0; j < W.length; j++) {
        let sum = b[j];
        for (let i = 0; i < currentA.length; i++) {
          sum += W[j][i] * currentA[i];
        }
        nextZ.push(sum);
      }

      if (actType === 'softmax') {
        const softA = softmaxArray(nextZ);
        for (let j = 0; j < nextZ.length; j++) {
          nextA.push(softA[j]);
        }
      } else {
        for (let j = 0; j < nextZ.length; j++) {
          nextA.push(activate(nextZ[j], actType));
        }
      }

      zValues.push(nextZ);
      activations.push(nextA);
      currentA = nextA;
    }

    this.lastActivations = activations;
    this.lastZValues = zValues;
    return { activations, zValues };
  }

  // Calculate Loss for single sample
  calculateLoss(prediction: number[], target: number[]): number {
    let loss = 0;
    if (this.config.lossFunction === 'cross-entropy') {
      for (let i = 0; i < target.length; i++) {
        const p = Math.max(1e-7, Math.min(1 - 1e-7, prediction[i]));
        loss -= target[i] * Math.log(p) + (1 - target[i]) * Math.log(1 - p);
      }
      return loss / target.length;
    } else {
      // Mean Squared Error (MSE)
      for (let i = 0; i < target.length; i++) {
        const diff = prediction[i] - target[i];
        loss += diff * diff;
      }
      return loss / (2 * target.length);
    }
  }

  // Train single batch / step using Gradient Descent Backpropagation
  trainSample(input: number[], target: number[], learningRate: number): InspectionSnapshot {
    const { activations, zValues } = this.forward(input);
    const L = this.weights.length; // Number of weight layers
    const prediction = activations[L];

    // Initialize gradients arrays matching weights structure
    const dW: number[][][] = this.weights.map((layerW) =>
      layerW.map((row) => new Array(row.length).fill(0))
    );
    const dB: number[][] = this.biases.map((layerB) => new Array(layerB.length).fill(0));

    // Compute Output Layer Deltas
    const deltas: number[][] = new Array(L);
    const lastLayerIdx = L - 1;
    const outputActType = this.config.outputActivation;
    const outputActivationVals = activations[L];

    const outputDeltas: number[] = [];
    for (let j = 0; j < outputActivationVals.length; j++) {
      const a = outputActivationVals[j];
      const y = target[j];
      let delta = 0;

      if (this.config.lossFunction === 'cross-entropy' && (outputActType === 'softmax' || outputActType === 'sigmoid')) {
        delta = a - y;
      } else {
        // MSE
        const diff = a - y;
        delta = diff * activateDerivative(a, outputActType);
      }
      outputDeltas.push(delta);
    }
    deltas[lastLayerIdx] = outputDeltas;

    // Backpropagate through hidden layers
    for (let l = L - 2; l >= 0; l--) {
      const nextDeltas = deltas[l + 1];
      const W_next = this.weights[l + 1];
      const actVals = activations[l + 1];
      const actType = this.config.hiddenActivation;

      const currentDeltas: number[] = [];
      const numNeurons = this.layerSizes[l + 1];

      for (let i = 0; i < numNeurons; i++) {
        let sum = 0;
        for (let j = 0; j < nextDeltas.length; j++) {
          sum += W_next[j][i] * nextDeltas[j];
        }
        const a = actVals[i];
        currentDeltas.push(sum * activateDerivative(a, actType));
      }
      deltas[l] = currentDeltas;
    }

    // Compute gradients dW and dB & update weights in place
    for (let l = 0; l < L; l++) {
      const layerDeltas = deltas[l];
      const prevActivations = activations[l];

      for (let j = 0; j < layerDeltas.length; j++) {
        const delta = layerDeltas[j];
        dB[l][j] = delta;
        this.biases[l][j] -= learningRate * delta;

        for (let i = 0; i < prevActivations.length; i++) {
          const grad = delta * prevActivations[i];
          dW[l][j][i] = grad;
          this.weights[l][j][i] -= learningRate * grad;
        }
      }
    }

    this.lastGradientsW = dW;
    this.lastGradientsB = dB;

    const loss = this.calculateLoss(prediction, target);

    return {
      inputs: input,
      targets: target,
      activations,
      zValues,
      weights: this.weights,
      biases: this.biases,
      gradientsW: dW,
      gradientsB: dB,
      loss,
      prediction,
    };
  }

  // Train Full Epoch across dataset samples
  trainEpoch(dataset: { inputs: number[][]; targets: number[][] }, learningRate: number): { averageLoss: number; accuracyOrMae: number } {
    let totalLoss = 0;
    let correctCount = 0;
    let totalMae = 0;

    for (let s = 0; s < dataset.inputs.length; s++) {
      const input = dataset.inputs[s];
      const target = dataset.targets[s];

      const snapshot = this.trainSample(input, target, learningRate);
      totalLoss += snapshot.loss;

      if (this.config.outputSize > 1) {
        const predClass = snapshot.prediction.indexOf(Math.max(...snapshot.prediction));
        const targetClass = target.indexOf(Math.max(...target));
        if (predClass === targetClass) correctCount++;
      } else {
        const diff = Math.abs(snapshot.prediction[0] - target[0]);
        totalMae += diff;
      }
    }

    const averageLoss = totalLoss / dataset.inputs.length;
    const accuracyOrMae =
      this.config.outputSize > 1
        ? (correctCount / dataset.inputs.length) * 100
        : totalMae / dataset.inputs.length;

    return { averageLoss, accuracyOrMae };
  }

  // Get Inspection Snapshot for single input without weight update
  inspect(input: number[], target?: number[]): InspectionSnapshot {
    const { activations, zValues } = this.forward(input);
    const prediction = activations[activations.length - 1];
    const loss = target ? this.calculateLoss(prediction, target) : 0;

    return {
      inputs: input,
      targets: target || [],
      activations,
      zValues,
      weights: this.weights,
      biases: this.biases,
      gradientsW: this.lastGradientsW,
      gradientsB: this.lastGradientsB,
      loss,
      prediction,
    };
  }
}
