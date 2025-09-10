import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap,
  Copy,
  RotateCcw,
  Settings,
  Eye,
  EyeOff,
  Download,
  Upload
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import Layout from '../../components/Layout/Layout';
import Card from '../../components/UI/Card';
import Badge from '../../components/UI/Badge';
import Button from '../../components/UI/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { fetchProblemBySlug } from '../../slices/problemSlice';
import { submitCode, runCode } from '../../slices/submissionSlice';
import toast from 'react-hot-toast';

const ProblemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { problem, loading } = useSelector((state) => state.problems);
  const { submitting, running } = useSelector((state) => state.submissions);
  const { user } = useSelector((state) => state.auth);

  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [fontSize, setFontSize] = useState(14);
  const [theme, setTheme] = useState('vs-dark');
  const [showTestCases, setShowTestCases] = useState(true);
  const [customInput, setCustomInput] = useState('');
  const [output, setOutput] = useState('');
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('description');

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'c', label: 'C' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'swift', label: 'Swift' },
    { value: 'kotlin', label: 'Kotlin' },
    { value: 'csharp', label: 'C#' },
    { value: 'php', label: 'PHP' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'ocaml', label: 'OCaml' },
    { value: 'vbnet', label: 'VB.NET' },
    { value: 'perl', label: 'Perl' },
    { value: 'prolog', label: 'Prolog' },
    { value: 'pascal', label: 'Pascal' },
    { value: 'cobol', label: 'COBOL' },
    { value: 'html', label: 'HTML/CSS/JS' }
  ];

  const themes = [
    { value: 'vs-dark', label: 'Dark' },
    { value: 'vs-light', label: 'Light' },
    { value: 'hc-black', label: 'High Contrast' }
  ];

  useEffect(() => {
    if (id) {
      dispatch(fetchProblemBySlug(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (problem?.codeTemplates?.[language]) {
      setCode(problem.codeTemplates[language]);
    }
  }, [problem, language]);

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    try {
      const result = await dispatch(runCode({
        problemId: id,
        code,
        language,
        input: customInput
      })).unwrap();
      
      setOutput(result.output);
      toast.success('Code executed successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to run code');
    }
  };

  const handleSubmitCode = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    try {
      const result = await dispatch(submitCode({
        problemId: id,
        code,
        language
      })).unwrap();
      
      setResults(result);
      
      if (result.status === 'Accepted') {
        toast.success('Congratulations! Your solution is correct!');
      } else {
        toast.error('Some test cases failed. Check the results below.');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to submit code');
    }
  };

  const handleResetCode = () => {
    if (problem?.codeTemplates?.[language]) {
      setCode(problem.codeTemplates[language]);
      toast.success('Code reset to template');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  const formatRuntime = (runtime) => {
    return `${runtime}ms`;
  };

  const formatMemory = (memory) => {
    return `${memory}MB`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" text="Loading problem..." />
        </div>
      </Layout>
    );
  }

  if (!problem) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Problem not found
            </h2>
            <Button onClick={() => navigate('/problems')}>
              Back to Problems
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Problem Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {problem.title}
              </h1>
              <div className="flex items-center space-x-4">
                <Badge variant={getDifficultyColor(problem.difficulty)}>
                  {problem.difficulty}
                </Badge>
                <span className="text-gray-600 dark:text-gray-400">
                  {problem.submissionsCount} submissions
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  {(problem.acceptanceRate * 100).toFixed(1)}% acceptance rate
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Upload
              </Button>
            </div>
          </div>

          {/* Tags */}
          <div className="flex items-center space-x-2 mb-4">
            {problem.tags?.map((tag) => (
              <Badge key={tag} variant="default" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Problem Description */}
          <div className="space-y-6">
            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="flex space-x-8">
                {[
                  { id: 'description', label: 'Description' },
                  { id: 'examples', label: 'Examples' },
                  { id: 'constraints', label: 'Constraints' },
                  { id: 'submissions', label: 'Submissions' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'description' && (
                <div className="prose dark:prose-invert max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: problem.description }} />
                </div>
              )}

              {activeTab === 'examples' && (
                <div className="space-y-4">
                  {problem.sampleTestCases?.map((testCase, index) => (
                    <Card key={index}>
                      <h4 className="font-semibold mb-2">Example {index + 1}:</h4>
                      <div className="space-y-2">
                        <div>
                          <strong>Input:</strong>
                          <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1">
                            {testCase.input}
                          </pre>
                        </div>
                        <div>
                          <strong>Output:</strong>
                          <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1">
                            {testCase.output}
                          </pre>
                        </div>
                        {testCase.explanation && (
                          <div>
                            <strong>Explanation:</strong>
                            <p className="mt-1">{testCase.explanation}</p>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {activeTab === 'constraints' && (
                <div className="space-y-4">
                  <Card>
                    <h4 className="font-semibold mb-2">Constraints:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {problem.constraints?.map((constraint, index) => (
                        <li key={index} className="text-gray-700 dark:text-gray-300">
                          {constraint}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              )}

              {activeTab === 'submissions' && (
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-400">
                    Your submission history will appear here
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Code Editor */}
          <div className="space-y-4">
            {/* Editor Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                >
                  {themes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-white"
                >
                  {[12, 14, 16, 18, 20].map((size) => (
                    <option key={size} value={size}>
                      {size}px
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetCode}
                  disabled={submitting || running}
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Reset
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(code)}
                >
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
              </div>
            </div>

            {/* Code Editor */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <Editor
                height="400px"
                language={({
                  javascript: 'javascript',
                  typescript: 'typescript',
                  python: 'python',
                  java: 'java',
                  cpp: 'cpp',
                  c: 'c',
                  go: 'go',
                  rust: 'rust',
                  swift: 'swift',
                  kotlin: 'kotlin',
                  csharp: 'csharp',
                  php: 'php',
                  ruby: 'ruby',
                  ocaml: 'ocaml',
                  vbnet: 'vb',
                  perl: 'perl',
                  prolog: 'prolog',
                  pascal: 'pascal',
                  cobol: 'plaintext',
                  html: 'html'
                }[language] || 'plaintext')}
                theme={theme}
                value={code}
                onChange={setCode}
                options={{
                  fontSize,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: 'on',
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollbar: {
                    vertical: 'visible',
                    horizontal: 'visible'
                  }
                }}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={handleRunCode}
                loading={running}
                disabled={submitting}
                className="flex-1"
              >
                <Play className="h-4 w-4 mr-2" />
                Run Code
              </Button>
              <Button
                variant="primary"
                onClick={handleSubmitCode}
                loading={submitting}
                disabled={running}
                className="flex-1"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Submit Solution
              </Button>
            </div>

            {/* Custom Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Custom Input
                </label>
                <button
                  onClick={() => setShowTestCases(!showTestCases)}
                  className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  {showTestCases ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {showTestCases && (
                <textarea
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Enter custom input for testing..."
                  className="w-full h-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              )}
            </div>

            {/* Output */}
            {output && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Output
                </h4>
                <pre className="w-full p-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm overflow-x-auto">
                  {output}
                </pre>
              </div>
            )}

            {/* Results */}
            {results && (
              <Card>
                <Card.Header>
                  <Card.Title>Submission Results</Card.Title>
                </Card.Header>
                <Card.Content>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Status:</span>
                      <Badge 
                        variant={results.status === 'Accepted' ? 'success' : 'error'}
                        size="sm"
                      >
                        {results.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Runtime:</span>
                        <p className="font-medium">{formatRuntime(results.runtime)}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Memory:</span>
                        <p className="font-medium">{formatMemory(results.memory)}</p>
                      </div>
                    </div>

                    {results.testCases && (
                      <div>
                        <h5 className="text-sm font-medium mb-2">Test Cases:</h5>
                        <div className="space-y-2">
                          {results.testCases.map((testCase, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                              <span className="text-sm">Test Case {index + 1}</span>
                              <Badge 
                                variant={testCase.passed ? 'success' : 'error'}
                                size="sm"
                              >
                                {testCase.passed ? 'Passed' : 'Failed'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card.Content>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProblemDetail;
