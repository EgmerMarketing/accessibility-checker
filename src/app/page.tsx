'use client';

import { useState } from 'react';
import { 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Shield,
  Mail,
  Globe,
  Users,
  DollarSign,
  Loader2,
  Eye,
  Type,
  FormInput,
  Layers,
  Navigation,
  MousePointer,
  Monitor,
  Palette
} from 'lucide-react';

interface AccessibilityCheck {
  id: string;
  name: string;
  passed: boolean;
  details?: string;
}

interface AccessibilityReport {
  url: string;
  checks: AccessibilityCheck[];
  grade: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  score: number;
}

export default function AccessibilityChecker() {
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AccessibilityReport | null>(null);
  const [error, setError] = useState('');

  const checkAccessibility = async () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/check-accessibility', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to check accessibility');
      }

      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    checkAccessibility();
  };

  const handleEmailCapture = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would send the email to a backend
    alert('Thank you! We will send you a detailed accessibility report soon.');
    setEmail('');
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600 bg-green-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      case 'Critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-green-600 bg-green-50';
      case 'B': return 'text-blue-600 bg-blue-50';
      case 'C': return 'text-yellow-600 bg-yellow-50';
      case 'D': return 'text-orange-600 bg-orange-50';
      case 'F': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCheckIcon = (check: AccessibilityCheck) => {
    const iconMap: { [key: string]: React.ReactNode } = {
      'page-title': <Type className="w-5 h-5" />,
      'lang-attribute': <Globe className="w-5 h-5" />,
      'images-alt-text': <Eye className="w-5 h-5" />,
      'heading-structure': <Layers className="w-5 h-5" />,
      'form-labels': <FormInput className="w-5 h-5" />,
      'skip-navigation': <Navigation className="w-5 h-5" />,
      'keyboard-trap-potential': <MousePointer className="w-5 h-5" />,
      'color-contrast': <Palette className="w-5 h-5" />
    };
    
    return iconMap[check.id] || <Monitor className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Accessibility Checker</h1>
                <p className="text-sm text-gray-600">by Egmer Marketing</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>15,000+ lawsuits filed</span>
              </div>
              <div className="flex items-center space-x-1">
                <AlertTriangle className="w-4 h-4" />
                <span>94.8% of sites fail</span>
              </div>
              <div className="flex items-center space-x-1">
                <DollarSign className="w-4 h-4" />
                <span>$200K+ lawsuit costs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Check Your Website's Accessibility
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Identify accessibility issues that could lead to costly lawsuits. 
            Get your compliance score and lawsuit risk assessment in seconds.
          </p>

          {/* URL Input Form */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Enter your website URL (e.g., https://example.com)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
                <span>{loading ? 'Checking...' : 'Check Accessibility'}</span>
              </button>
            </div>
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}
          </form>
        </div>

        {/* Stats Banner - Mobile Version */}
        <div className="md:hidden bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-8">
          <div className="grid grid-cols-1 gap-3 text-center text-sm">
            <div className="flex items-center justify-center space-x-2 text-red-600">
              <Users className="w-4 h-4" />
              <span>15,000+ lawsuits filed</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-yellow-600">
              <AlertTriangle className="w-4 h-4" />
              <span>94.8% of sites fail</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-orange-600">
              <DollarSign className="w-4 h-4" />
              <span>$200K+ lawsuit costs</span>
            </div>
          </div>
        </div>

        {/* Results */}
        {report && (
          <div className="space-y-8">
            {/* Score and Grade */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {report.score}%
                  </div>
                  <div className="text-gray-600">Accessibility Score</div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="text-center">
                  <div className={`inline-block px-4 py-2 rounded-full text-2xl font-bold ${getGradeColor(report.grade)}`}>
                    {report.grade}
                  </div>
                  <div className="text-gray-600 mt-2">Overall Grade</div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="text-center">
                  <div className={`inline-block px-4 py-2 rounded-full text-lg font-semibold ${getRiskColor(report.riskLevel)}`}>
                    {report.riskLevel}
                  </div>
                  <div className="text-gray-600 mt-2">Lawsuit Risk</div>
                </div>
              </div>
            </div>

            {/* Accessibility Checklist */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">Accessibility Checklist</h3>
                <p className="text-gray-600 mt-1">Common accessibility issues that could lead to lawsuits</p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {report.checks.map((check) => (
                    <div key={check.id} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                      <div className="flex-shrink-0 mt-0.5">
                        {getCheckIcon(check)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-gray-900">{check.name}</h4>
                          <div className="flex items-center space-x-1">
                            {check.passed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                            <span className={`text-sm font-medium ${check.passed ? 'text-green-600' : 'text-red-600'}`}>
                              {check.passed ? 'PASS' : 'FAIL'}
                            </span>
                          </div>
                        </div>
                        {check.details && (
                          <p className="text-sm text-gray-600 mt-1">{check.details}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Email Capture */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white p-8">
              <div className="max-w-3xl mx-auto text-center">
                <h3 className="text-2xl font-bold mb-2">Get Your Full Accessibility Report</h3>
                <p className="text-blue-100 mb-6">
                  Receive a detailed analysis with prioritized fixes and compliance recommendations.
                </p>
                <form onSubmit={handleEmailCapture} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-white focus:ring-opacity-50"
                    required
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Get Report</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}