"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { DemoHeader } from "@/components/demos/DemoHeader";

class TreeNode {
  value: number;
  left: TreeNode | null = null;
  right: TreeNode | null = null;
  x: number = 0;
  y: number = 0;

  constructor(value: number) {
    this.value = value;
  }
}

export default function BSTVisualizer() {
  const [root, setRoot] = useState<TreeNode | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [traversalResult, setTraversalResult] = useState<number[]>([]);
  const [traversalType, setTraversalType] = useState<
    "inorder" | "preorder" | "postorder"
  >("inorder");
  const [highlightedNodes, setHighlightedNodes] = useState<number[]>([]);

  const insert = (value: number) => {
    const newNode = new TreeNode(value);
    if (!root) {
      setRoot(newNode);
      return;
    }

    const insertNode = (node: TreeNode, newNode: TreeNode): TreeNode => {
      if (newNode.value < node.value) {
        node.left = node.left ? insertNode(node.left, newNode) : newNode;
      } else if (newNode.value > node.value) {
        node.right = node.right ? insertNode(node.right, newNode) : newNode;
      }
      return node;
    };

    const newRoot = { ...root };
    insertNode(newRoot, newNode);
    setRoot(newRoot);
  };

  const deleteNode = (value: number) => {
    const deleteNodeHelper = (
      node: TreeNode | null,
      value: number
    ): TreeNode | null => {
      if (!node) return null;

      if (value < node.value) {
        node.left = deleteNodeHelper(node.left, value);
      } else if (value > node.value) {
        node.right = deleteNodeHelper(node.right, value);
      } else {
        // Node to delete found
        if (!node.left && !node.right) return null;
        if (!node.left) return node.right;
        if (!node.right) return node.left;

        // Node with two children
        let minRight = node.right;
        while (minRight.left) {
          minRight = minRight.left;
        }
        node.value = minRight.value;
        node.right = deleteNodeHelper(node.right, minRight.value);
      }
      return node;
    };

    setRoot(deleteNodeHelper(root, value));
  };

  const handleInsert = () => {
    const value = parseInt(inputValue);
    if (!isNaN(value) && value >= 0 && value <= 999) {
      insert(value);
      setInputValue("");
    }
  };

  const handleDelete = () => {
    const value = parseInt(inputValue);
    if (!isNaN(value)) {
      deleteNode(value);
      setInputValue("");
    }
  };

  const calculatePositions = (
    node: TreeNode | null,
    x: number,
    y: number,
    spacing: number
  ) => {
    if (!node) return;

    node.x = x;
    node.y = y;

    if (node.left) {
      calculatePositions(node.left, x - spacing, y + 80, spacing / 2);
    }
    if (node.right) {
      calculatePositions(node.right, x + spacing, y + 80, spacing / 2);
    }
  };

  const animateTraversal = async (type: "inorder" | "preorder" | "postorder") => {
    const result: number[] = [];
    const highlighted: number[] = [];

    const sleep = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    const traverse = async (node: TreeNode | null) => {
      if (!node) return;

      if (type === "preorder") {
        highlighted.push(node.value);
        setHighlightedNodes([...highlighted]);
        result.push(node.value);
        setTraversalResult([...result]);
        await sleep(500);
      }

      await traverse(node.left);

      if (type === "inorder") {
        highlighted.push(node.value);
        setHighlightedNodes([...highlighted]);
        result.push(node.value);
        setTraversalResult([...result]);
        await sleep(500);
      }

      await traverse(node.right);

      if (type === "postorder") {
        highlighted.push(node.value);
        setHighlightedNodes([...highlighted]);
        result.push(node.value);
        setTraversalResult([...result]);
        await sleep(500);
      }
    };

    setTraversalResult([]);
    setHighlightedNodes([]);
    await traverse(root);
  };

  const clearTree = () => {
    setRoot(null);
    setTraversalResult([]);
    setHighlightedNodes([]);
  };

  const createSampleTree = () => {
    clearTree();
    [50, 30, 70, 20, 40, 60, 80].forEach((val) => insert(val));
  };

  if (root) {
    calculatePositions(root, 400, 50, 150);
  }

  const renderTree = (node: TreeNode | null): React.JSX.Element[] => {
    if (!node) return [];

    const elements: React.JSX.Element[] = [];

    // Draw lines to children
    if (node.left) {
      elements.push(
        <line
          key={`line-left-${node.value}`}
          x1={node.x}
          y1={node.y}
          x2={node.left.x}
          y2={node.left.y}
          stroke="var(--muted)"
          strokeWidth="2"
        />
      );
      elements.push(...renderTree(node.left));
    }

    if (node.right) {
      elements.push(
        <line
          key={`line-right-${node.value}`}
          x1={node.x}
          y1={node.y}
          x2={node.right.x}
          y2={node.right.y}
          stroke="var(--muted)"
          strokeWidth="2"
        />
      );
      elements.push(...renderTree(node.right));
    }

    // Draw node
    const isHighlighted = highlightedNodes.includes(node.value);
    elements.push(
      <g key={`node-${node.value}`}>
        <circle
          cx={node.x}
          cy={node.y}
          r="25"
          fill={isHighlighted ? "#10b981" : "#06b6d4"}
          stroke="white"
          strokeWidth="2"
        />
        <text
          x={node.x}
          y={node.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="black"
          fontSize="16"
          fontWeight="bold"
        >
          {node.value}
        </text>
      </g>
    );

    return elements;
  };

  return (
    <div className="lab bg-paper text-ink">
      <DemoHeader
        title="Binary Search Tree Visualizer"
        description="Interactive BST operations and traversals"
      />

      {/* Controls */}
      <div className="border-b border-rule bg-wash">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* A placeholder is not a label: it disappears the moment someone
                types, and screen readers may not announce it at all. */}
            <label htmlFor="bst-value" className="sr-only">
              Node value to insert (0–999)
            </label>
            <input
              id="bst-value"
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleInsert()}
              placeholder="Enter value (0-999)"
              className="min-h-[44px] px-4 py-2 bg-paper border border-muted rounded text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              onClick={handleInsert}
              className="flex items-center gap-2 px-4 py-2 bg-ink text-paper hover:bg-tech rounded font-medium transition-all"
            >
              <Plus className="h-4 w-4" />
              Insert
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-negative text-paper hover:underline rounded font-medium transition-all"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>

            <div className="hidden sm:block h-6 w-px bg-ink/10" />

            <button
              onClick={createSampleTree}
              className="px-4 py-2 bg-ink/10 hover:bg-ink/15 text-ink rounded font-medium transition-all"
            >
              Sample Tree
            </button>
            <button
              onClick={clearTree}
              className="px-4 py-2 bg-ink/10 hover:bg-ink/15 text-ink rounded font-medium transition-all"
            >
              Clear
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-4">
            <span className="text-sm text-muted">Traversal:</span>
            {(["inorder", "preorder", "postorder"] as const).map((type) => (
              <button
                key={type}
                  aria-pressed={traversalType === type}
                onClick={() => {
                  setTraversalType(type);
                  animateTraversal(type);
                }}
                className={`px-4 py-2 rounded text-sm font-medium transition-all ${
                  traversalType === type
                    ? "bg-tech text-paper"
                    : "bg-ink/10 text-ink hover:bg-ink/15"
                }`}
              >
                <span className="capitalize">{type}</span>
              </button>
            ))}
            {traversalResult.length > 0 && (
              <div className="ml-4 px-4 py-2 bg-ink/10 rounded">
                <span className="text-sm text-muted">Result: </span>
                <span className="text-sm text-ink font-mono">
                  [{traversalResult.join(", ")}]
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visualization */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="bg-wash border border-rule rounded p-3 sm:p-8">
          {root ? (
            <svg viewBox="0 0 800 500" className="mx-auto w-full max-w-[800px]" aria-label="Binary search tree">
              {renderTree(root)}
            </svg>
          ) : (
            <div className="h-[500px] flex items-center justify-center text-muted">
              <div className="text-center">
                <p className="text-lg mb-2">Tree is empty</p>
                <p className="text-sm">
                  Insert values or create a sample tree to get started
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-wash border border-rule rounded p-4">
            <h2 className="font-semibold text-ink mb-2">In-Order</h2>
            <p className="text-sm text-muted">Left → Root → Right</p>
            <p className="text-xs text-muted mt-2">
              Returns nodes in sorted order
            </p>
          </div>
          <div className="bg-wash border border-rule rounded p-4">
            <h2 className="font-semibold text-ink mb-2">Pre-Order</h2>
            <p className="text-sm text-muted">Root → Left → Right</p>
            <p className="text-xs text-muted mt-2">
              Used to copy the tree
            </p>
          </div>
          <div className="bg-wash border border-rule rounded p-4">
            <h2 className="font-semibold text-ink mb-2">Post-Order</h2>
            <p className="text-sm text-muted">Left → Right → Root</p>
            <p className="text-xs text-muted mt-2">
              Used to delete the tree
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
