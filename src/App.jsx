import React, { useState, useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Handle,
  Position,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

// 1. Schema Definition
const initialSchemaNodes = [
  {
    id: 'questions',
    type: 'tableNode',
    position: { x: 50, y: 50 },
    data: {
      label: 'Questions',
      columns: [
        { name: 'id', type: 'UUID', isPk: true },
        { name: 'text', type: 'TEXT' },
        { name: 'created_at', type: 'TIMESTAMP' },
      ],
    },
  },
  {
    id: 'parameters',
    type: 'tableNode',
    position: { x: 850, y: 50 },
    data: {
      label: 'Parameters',
      columns: [
        { name: 'id', type: 'UUID', isPk: true },
        { name: 'name', type: 'VARCHAR' },
        { name: 'type', type: 'ENUM', isEnum: true },
        { name: 'weight', type: 'FLOAT' },
      ],
    },
  },
  {
    id: 'question_parameters',
    type: 'tableNode',
    position: { x: 450, y: 50 },
    data: {
      label: 'Question_Parameters',
      columns: [
        { name: 'id', type: 'UUID', isPk: true },
        { name: 'question_id', type: 'UUID', isFk: true },
        { name: 'parameter_id', type: 'UUID', isFk: true },
        { name: 'is_active', type: 'BOOLEAN' },
      ],
    },
  },
  {
    id: 'videos',
    type: 'tableNode',
    position: { x: 50, y: 300 },
    data: {
      label: 'Videos',
      columns: [
        { name: 'id', type: 'UUID', isPk: true },
        { name: 'question_id', type: 'UUID', isFk: true },
        { name: 'url', type: 'VARCHAR' },
        { name: 'submitted_at', type: 'TIMESTAMP' },
      ],
    },
  },
  {
    id: 'evaluations',
    type: 'tableNode',
    position: { x: 50, y: 550 },
    data: {
      label: 'Evaluations',
      columns: [
        { name: 'id', type: 'UUID', isPk: true },
        { name: 'video_id', type: 'UUID', isFk: true },
        { name: 'overall_score', type: 'FLOAT' },
        { name: 'is_fail', type: 'BOOLEAN' },
      ],
    },
  },
  {
    id: 'evaluation_details',
    type: 'tableNode',
    position: { x: 450, y: 550 },
    data: {
      label: 'Evaluation_Details',
      columns: [
        { name: 'id', type: 'UUID', isPk: true },
        { name: 'eval_id', type: 'UUID', isFk: true },
        { name: 'parameter_id', type: 'UUID', isFk: true },
        { name: 'score', type: 'FLOAT' },
        { name: 'no_go_detected', type: 'BOOLEAN' },
      ],
    },
  },
];

// 2. Styled Edges with Directional Arrows
const edgeOptions = {
  type: 'smoothstep',
  animated: false,
  style: { stroke: '#818cf8', strokeWidth: 2 },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#818cf8' },
};

const initialSchemaEdges = [
  {
    id: 'e-q-qp',
    source: 'questions',
    sourceHandle: 'src-id',
    target: 'question_parameters',
    targetHandle: 'tgt-question_id',
    ...edgeOptions,
  },
  {
    id: 'e-p-qp',
    source: 'parameters',
    sourceHandle: 'src-id',
    target: 'question_parameters',
    targetHandle: 'tgt-parameter_id',
    ...edgeOptions,
  },
  {
    id: 'e-q-v',
    source: 'questions',
    sourceHandle: 'src-id',
    target: 'videos',
    targetHandle: 'tgt-question_id',
    ...edgeOptions,
  },
  {
    id: 'e-v-ev',
    source: 'videos',
    sourceHandle: 'src-id',
    target: 'evaluations',
    targetHandle: 'tgt-video_id',
    ...edgeOptions,
  },
  {
    id: 'e-ev-ed',
    source: 'evaluations',
    sourceHandle: 'src-id',
    target: 'evaluation_details',
    targetHandle: 'tgt-eval_id',
    ...edgeOptions,
  },
  {
    id: 'e-p-ed',
    source: 'parameters',
    sourceHandle: 'src-id',
    target: 'evaluation_details',
    targetHandle: 'tgt-parameter_id',
    ...edgeOptions,
  },
];

// 3. Modernized Custom Node
const TableNode = ({ data, id }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg min-w-[320px] flex flex-col font-sans overflow-hidden transition-all hover:shadow-xl">
      {/* Sleek Table Header */}
      <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center border-t-4 border-t-indigo-500">
        <div className="flex items-center gap-2 w-full">
          <svg
            className="w-4 h-4 text-indigo-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
            />
          </svg>
          <input
            className="bg-transparent font-bold text-slate-800 outline-none w-full focus:border-b focus:border-indigo-300 transition-colors"
            value={data.label}
            onChange={(e) => data.onEditName(id, e.target.value)}
            placeholder="table_name"
          />
        </div>
        <button
          onClick={() => data.onAddColumn(id)}
          className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-1 rounded transition-colors"
          title="Add Column"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>
      </div>

      {/* Table Rows (Columns) */}
      <div className="flex flex-col py-2">
        {data.columns.map((col, idx) => (
          <div
            key={idx}
            className="relative flex items-center px-3 py-1.5 hover:bg-slate-50 group"
          >
            {/* Target Handle (Incoming FKs) */}
            <Handle
              type="target"
              position={Position.Left}
              id={`tgt-${col.name}`}
              className="w-3 h-3 bg-indigo-500 border-2 border-white shadow-sm -ml-[6.5px]"
            />

            {/* PK/FK Badges */}
            <div className="w-10 flex justify-center shrink-0">
              {col.isPk && (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md border border-amber-200 shadow-sm">
                  PK
                </span>
              )}
              {col.isFk && (
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded-md border border-indigo-200 shadow-sm">
                  FK
                </span>
              )}
            </div>

            {/* Editable Fields */}
            <div className="flex flex-1 gap-3 mx-2 items-center">
              <input
                className={`bg-transparent outline-none w-1/2 text-sm border-b border-transparent focus:border-indigo-300 transition-colors ${col.isPk ? 'font-semibold text-slate-900' : 'text-slate-700'}`}
                value={col.name}
                onChange={(e) =>
                  data.onEditColumn(id, idx, 'name', e.target.value)
                }
              />
              <input
                className="bg-transparent outline-none w-1/2 text-xs font-mono text-slate-500 border-b border-transparent focus:border-indigo-300 transition-colors"
                value={col.type}
                onChange={(e) =>
                  data.onEditColumn(id, idx, 'type', e.target.value)
                }
              />
            </div>

            {/* Delete Row Button */}
            <button
              onClick={() => data.onRemoveColumn(id, idx)}
              className="text-slate-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Source Handle (Outgoing PKs) */}
            <Handle
              type="source"
              position={Position.Right}
              id={`src-${col.name}`}
              className="w-3 h-3 bg-indigo-500 border-2 border-white shadow-sm -mr-[6.5px]"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const nodeTypes = { tableNode: TableNode };

// 4. Main App Component
export default function EditableERD() {
  const [nodes, setNodes] = useState(initialSchemaNodes);
  const [edges, setEdges] = useState(initialSchemaEdges);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, ...edgeOptions }, eds)),
    [],
  );

  const onEditName = (id, newName) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, label: newName } }
          : node,
      ),
    );
  };

  const onAddColumn = (id) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                columns: [
                  ...node.data.columns,
                  {
                    name: 'new_col',
                    type: 'VARCHAR',
                    isPk: false,
                    isFk: false,
                  },
                ],
              },
            }
          : node,
      ),
    );
  };

  const onEditColumn = (id, colIdx, field, val) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id !== id) return node;
        const newCols = [...node.data.columns];
        newCols[colIdx][field] = val;
        return { ...node, data: { ...node.data, columns: newCols } };
      }),
    );
  };

  const onRemoveColumn = (id, colIdx) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id !== id) return node;
        return {
          ...node,
          data: {
            ...node.data,
            columns: node.data.columns.filter((_, i) => i !== colIdx),
          },
        };
      }),
    );
  };

  const nodesWithHandlers = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      onEditName,
      onAddColumn,
      onEditColumn,
      onRemoveColumn,
    },
  }));

  return (
    <div className="h-screen w-full flex flex-col font-sans bg-slate-100">
      {/* Clean Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-200 shadow-sm z-10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-slate-800 font-bold text-lg leading-tight">
              Video AI Architecture
            </h2>
            <p className="text-slate-500 text-xs font-medium">
              Read-Only Topology (Code Managed)
            </p>
          </div>
        </div>
        {/* Status indicator for a polished look */}
        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Live Sync
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodesWithHandlers}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.2}
        >
          <Background color="#94a3b8" gap={16} size={1.5} />
          <Controls className="bg-white shadow-md border border-slate-200 rounded-lg overflow-hidden" />
        </ReactFlow>
      </div>
    </div>
  );
}
