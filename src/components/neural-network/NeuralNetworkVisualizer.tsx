import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DATASETS, DatasetDef } from '../../lib/neural-network/datasets';
import { NeuralNetwork, ActivationType, InspectionSnapshot } from '../../lib/neural-network/engine';
import { WizardControls } from './WizardControls';
import { NetworkGraph } from './NetworkGraph';
import { SampleInspector } from './SampleInspector';
import { MetricsCharts } from './MetricsCharts';
import { EducationalGuide } from './EducationalGuide';
import { DigitCanvas } from './DigitCanvas';

export const NeuralNetworkVisualizer: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedDataset, setSelectedDataset] = useState<DatasetDef>(DATASETS.iris);
  const [hiddenSizes, setHiddenSizes] = useState<number[]>([4, 3]);
  const [hiddenActivation, setHiddenActivation] = useState<ActivationType>('relu');
  const [learningRate, setLearningRate] = useState<number>(0.05);

  const [epoch, setEpoch] = useState<number>(0);
  const [epochSpeed, setEpochSpeed] = useState<number>(10);
  const [isTraining, setIsTraining] = useState<boolean>(false);

  const [sampleIndex, setSampleIndex] = useState<number>(0);
  const [lossHistory, setLossHistory] = useState<number[]>([]);
  const [accuracyHistory, setAccuracyHistory] = useState<number[]>([]);

  const [snapshot, setSnapshot] = useState<InspectionSnapshot | null>(null);

  // Neural Network Instance Ref
  const nnRef = useRef<NeuralNetwork | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastStepTimeRef = useRef<number>(0);

  // Instantiate or reset network when configuration changes
  const initNetwork = useCallback(() => {
    const net = new NeuralNetwork({
      inputSize: selectedDataset.inputSize,
      hiddenSizes,
      outputSize: selectedDataset.outputSize,
      hiddenActivation,
      outputActivation: selectedDataset.defaultOutputActivation,
      lossFunction: selectedDataset.defaultLoss,
    });

    nnRef.current = net;
    setEpoch(0);
    setLossHistory([]);
    setAccuracyHistory([]);

    const initialInput = selectedDataset.inputs[0] || [];
    const initialTarget = selectedDataset.targets[0] || [];
    const initialSnapshot = net.inspect(initialInput, initialTarget);
    setSnapshot(initialSnapshot);
    setSampleIndex(0);
  }, [selectedDataset, hiddenSizes, hiddenActivation]);

  useEffect(() => {
    initNetwork();
  }, [initNetwork]);

  // Handle dataset selection update
  const handleSelectDataset = (dataset: DatasetDef) => {
    setSelectedDataset(dataset);
    setHiddenActivation(dataset.defaultActivation);
    setSampleIndex(0);
    if (dataset.id === 'xor') {
      setHiddenSizes([3]);
    } else if (dataset.id === 'iris') {
      setHiddenSizes([4, 3]);
    } else if (dataset.id === 'auto_mpg') {
      setHiddenSizes([4]);
    } else if (dataset.id === 'mnist') {
      setHiddenSizes([8, 6]);
    }
  };

  // Inspect current selected sample
  useEffect(() => {
    if (!nnRef.current) return;
    const currentInput = selectedDataset.inputs[sampleIndex] || [];
    const currentTarget = selectedDataset.targets[sampleIndex] || [];
    const currentSnap = nnRef.current.inspect(currentInput, currentTarget);
    setSnapshot(currentSnap);
  }, [sampleIndex, selectedDataset]);

  // Step 1 Single Training Epoch
  const stepEpoch = useCallback(() => {
    if (!nnRef.current) return;
    const net = nnRef.current;

    const { averageLoss, accuracyOrMae } = net.trainEpoch(
      { inputs: selectedDataset.inputs, targets: selectedDataset.targets },
      learningRate
    );

    setEpoch((prev) => prev + 1);
    setLossHistory((prev) => [...prev.slice(-100), averageLoss]);
    setAccuracyHistory((prev) => [...prev.slice(-100), accuracyOrMae]);

    const currentInput = selectedDataset.inputs[sampleIndex] || [];
    const currentTarget = selectedDataset.targets[sampleIndex] || [];
    const snap = net.inspect(currentInput, currentTarget);
    setSnapshot(snap);
  }, [selectedDataset, learningRate, sampleIndex]);

  // Real-time Training Animation Loop
  useEffect(() => {
    if (!isTraining) {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    const loop = (timestamp: number) => {
      const interval = 1000 / epochSpeed;
      if (timestamp - lastStepTimeRef.current >= interval) {
        stepEpoch();
        lastStepTimeRef.current = timestamp;
      }
      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isTraining, epochSpeed, stepEpoch]);

  // Handle Canvas Digit Draw for MNIST
  const handleDigitDraw = (pixels: number[]) => {
    if (selectedDataset.id !== 'mnist' || !nnRef.current) return;
    const net = nnRef.current;
    const snap = net.inspect(pixels);
    setSnapshot(snap);
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Wizard Stepper Controls */}
      <WizardControls
        currentStep={currentStep}
        setStep={setCurrentStep}
        selectedDataset={selectedDataset}
        onSelectDataset={handleSelectDataset}
        hiddenSizes={hiddenSizes}
        setHiddenSizes={setHiddenSizes}
        hiddenActivation={hiddenActivation}
        setHiddenActivation={setHiddenActivation}
        learningRate={learningRate}
        setLearningRate={setLearningRate}
        isTraining={isTraining}
        onToggleTraining={() => setIsTraining(!isTraining)}
        onStepEpoch={stepEpoch}
        onReset={initNetwork}
        epoch={epoch}
        epochSpeed={epochSpeed}
        setEpochSpeed={setEpochSpeed}
      />

      {/* MNIST Digit Drawing Canvas Section */}
      {selectedDataset.id === 'mnist' && (
        <div className="flex justify-center my-4">
          <DigitCanvas
            onDraw={handleDigitDraw}
            prediction={snapshot?.prediction}
          />
        </div>
      )}

      {/* SVG Topology Graph Visualizer */}
      {snapshot && (
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500 px-1">
            <span className="font-semibold uppercase tracking-wide">Visual Representation</span>
            <span>Hover nodes/edges to inspect activations &amp; weights</span>
          </div>
          <NetworkGraph
            snapshot={snapshot}
            dataset={selectedDataset}
            hiddenSizes={hiddenSizes}
          />
        </div>
      )}

      {/* Data Sample Inspector & Mathematics Panel */}
      {snapshot && (
        <SampleInspector
          snapshot={snapshot}
          dataset={selectedDataset}
          sampleIndex={sampleIndex}
          setSampleIndex={setSampleIndex}
        />
      )}

      {/* Training Loss & Accuracy Metrics Canvas Charts */}
      <MetricsCharts
        lossHistory={lossHistory}
        accuracyHistory={accuracyHistory}
        isClassification={selectedDataset.outputSize > 1}
      />

      {/* Educational Walkthrough Section */}
      <EducationalGuide />
    </div>
  );
};
