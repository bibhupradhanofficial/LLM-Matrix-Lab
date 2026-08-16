export interface DatasetDef {
  id: string;
  name: string;
  type: 'binary' | 'classification' | 'regression' | 'mnist';
  description: string;
  inputNames: string[];
  outputNames: string[];
  inputSize: number;
  outputSize: number;
  defaultActivation: 'sigmoid' | 'relu' | 'tanh';
  defaultOutputActivation: 'sigmoid' | 'softmax' | 'linear';
  defaultLoss: 'mse' | 'cross-entropy';
  inputs: number[][];
  targets: number[][];
  sampleLabels?: string[];
}

export const DATASETS: Record<string, DatasetDef> = {
  xor: {
    id: 'xor',
    name: 'xor',
    type: 'binary',
    description: 'Can a hidden layer learn a non-linear XOR decision boundary?',
    inputNames: ['Input X1', 'Input X2'],
    outputNames: ['Output (0 or 1)'],
    inputSize: 2,
    outputSize: 1,
    defaultActivation: 'tanh',
    defaultOutputActivation: 'sigmoid',
    defaultLoss: 'mse',
    inputs: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    targets: [
      [0],
      [1],
      [1],
      [0],
    ],
    sampleLabels: ['[0,0] -> 0', '[0,1] -> 1', '[1,0] -> 1', '[1,1] -> 0'],
  },

  iris: {
    id: 'iris',
    name: 'iris',
    type: 'classification',
    description: 'Classify flower species from 4 physical petal/sepal dimensions.',
    inputNames: ['Sepal Length', 'Sepal Width', 'Petal Length', 'Petal Width'],
    outputNames: ['Setosa', 'Versicolor', 'Virginica'],
    inputSize: 4,
    outputSize: 3,
    defaultActivation: 'relu',
    defaultOutputActivation: 'softmax',
    defaultLoss: 'cross-entropy',
    inputs: [
      // Normalized iris samples (Setosa)
      [0.22, 0.63, 0.07, 0.04],
      [0.17, 0.42, 0.07, 0.04],
      [0.11, 0.50, 0.05, 0.04],
      [0.08, 0.46, 0.08, 0.04],
      [0.19, 0.67, 0.07, 0.04],

      // Normalized iris samples (Versicolor)
      [0.75, 0.50, 0.63, 0.54],
      [0.58, 0.38, 0.59, 0.58],
      [0.72, 0.46, 0.66, 0.63],
      [0.33, 0.13, 0.39, 0.42],
      [0.53, 0.33, 0.51, 0.54],

      // Normalized iris samples (Virginica)
      [0.56, 0.54, 0.85, 0.96],
      [0.42, 0.29, 0.69, 0.75],
      [0.78, 0.42, 0.98, 0.83],
      [0.56, 0.38, 0.78, 0.92],
      [0.67, 0.42, 0.75, 0.92],
    ],
    targets: [
      // Setosa [1, 0, 0]
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      // Versicolor [0, 1, 0]
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
      // Virginica [0, 0, 1]
      [0, 0, 1],
      [0, 0, 1],
      [0, 0, 1],
      [0, 0, 1],
      [0, 0, 1],
    ],
    sampleLabels: [
      'Setosa Sample #1',
      'Setosa Sample #2',
      'Setosa Sample #3',
      'Setosa Sample #4',
      'Setosa Sample #5',
      'Versicolor Sample #1',
      'Versicolor Sample #2',
      'Versicolor Sample #3',
      'Versicolor Sample #4',
      'Versicolor Sample #5',
      'Virginica Sample #1',
      'Virginica Sample #2',
      'Virginica Sample #3',
      'Virginica Sample #4',
      'Virginica Sample #5',
    ],
  },

  auto_mpg: {
    id: 'auto_mpg',
    name: 'auto_mpg',
    type: 'regression',
    description: 'Predict car fuel efficiency (MPG) from engine features.',
    inputNames: ['Cylinders (norm)', 'Horsepower (norm)', 'Weight (norm)'],
    outputNames: ['Fuel Efficiency (MPG norm)'],
    inputSize: 3,
    outputSize: 1,
    defaultActivation: 'relu',
    defaultOutputActivation: 'sigmoid',
    defaultLoss: 'mse',
    inputs: [
      [0.8, 0.65, 0.72],
      [0.8, 0.80, 0.85],
      [0.4, 0.35, 0.40],
      [0.4, 0.45, 0.48],
      [0.2, 0.20, 0.25],
      [0.2, 0.25, 0.30],
      [0.8, 0.90, 0.92],
      [0.4, 0.30, 0.35],

    ],
    targets: [
      [0.35],
      [0.25],
      [0.65],
      [0.55],
      [0.88],
      [0.82],
      [0.20],
      [0.72],
    ],
    sampleLabels: [
      'V8 Heavy Sedan',
      'V8 Muscle Truck',
      'Inline-4 Compact',
      'Inline-4 Midsize',
      'Economy Hatchback',
      'Light Hybrid',
      'Supercharged V8',
      'Efficient Coupe',
    ],
  },

  mnist: {
    id: 'mnist',
    name: 'mnist',
    type: 'mnist',
    description: 'Recognize handwritten digits (0-9) drawn on interactive canvas.',
    inputNames: ['Pixel Grid (784 features reduced)'],
    outputNames: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    inputSize: 16, // 4x4 downsampled visual grid for clear network graph
    outputSize: 10,
    defaultActivation: 'relu',
    defaultOutputActivation: 'softmax',
    defaultLoss: 'cross-entropy',
    inputs: [
      // Digit 0 prototype
      [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0],
      // Digit 1 prototype
      [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      // Digit 2 prototype
      [0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1],
      // Digit 3 prototype
      [0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0],
      // Digit 4 prototype
      [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0],
      // Digit 5 prototype
      [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0],
      // Digit 6 prototype
      [0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 0],
      // Digit 7 prototype
      [1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0],
      // Digit 8 prototype
      [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0],
      // Digit 9 prototype
      [0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0],
    ],
    targets: [
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0], // 0
      [0, 1, 0, 0, 0, 0, 0, 0, 0, 0], // 1
      [0, 0, 1, 0, 0, 0, 0, 0, 0, 0], // 2
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 0], // 3
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 0], // 4
      [0, 0, 0, 0, 0, 1, 0, 0, 0, 0], // 5
      [0, 0, 0, 0, 0, 0, 1, 0, 0, 0], // 6
      [0, 0, 0, 0, 0, 0, 0, 1, 0, 0], // 7
      [0, 0, 0, 0, 0, 0, 0, 0, 1, 0], // 8
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 1], // 9
    ],
    sampleLabels: [
      'Digit 0',
      'Digit 1',
      'Digit 2',
      'Digit 3',
      'Digit 4',
      'Digit 5',
      'Digit 6',
      'Digit 7',
      'Digit 8',
      'Digit 9',
    ],
  },
};
