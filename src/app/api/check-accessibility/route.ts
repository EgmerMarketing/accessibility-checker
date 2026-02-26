import { NextRequest, NextResponse } from 'next/server';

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

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Validate URL format
    let validUrl: URL;
    try {
      validUrl = new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Fetch the HTML content
    const response = await fetch(validUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch website' }, { status: 400 });
    }

    const html = await response.text();
    
    // Perform accessibility checks
    const checks = performAccessibilityChecks(html);
    
    // Calculate score and grade
    const passedChecks = checks.filter(check => check.passed).length;
    const score = Math.round((passedChecks / checks.length) * 100);
    
    const grade = calculateGrade(score);
    const riskLevel = calculateRiskLevel(score, checks);

    const report: AccessibilityReport = {
      url: validUrl.toString(),
      checks,
      grade,
      riskLevel,
      score
    };

    return NextResponse.json(report);
  } catch (error) {
    console.error('Error checking accessibility:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function performAccessibilityChecks(html: string): AccessibilityCheck[] {
  const checks: AccessibilityCheck[] = [];

  // Check for page title
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  checks.push({
    id: 'page-title',
    name: 'Missing page title',
    passed: !!titleMatch && titleMatch[1].trim().length > 0,
    details: titleMatch ? `Title found: "${titleMatch[1].trim()}"` : 'No title element found'
  });

  // Check for lang attribute
  const langMatch = html.match(/<html[^>]*\slang\s*=\s*["']([^"']*)["']/i);
  checks.push({
    id: 'lang-attribute',
    name: 'Missing lang attribute',
    passed: !!langMatch,
    details: langMatch ? `Language: ${langMatch[1]}` : 'No lang attribute on html element'
  });

  // Check for images without alt text
  const imgMatches = html.match(/<img[^>]*>/gi) || [];
  const imagesWithoutAlt = imgMatches.filter(img => {
    const altMatch = img.match(/alt\s*=\s*["']([^"']*)["']/i);
    return !altMatch || altMatch[1].trim() === '';
  });
  checks.push({
    id: 'images-alt-text',
    name: 'Images without alt text',
    passed: imagesWithoutAlt.length === 0,
    details: `${imagesWithoutAlt.length} images missing alt text out of ${imgMatches.length} total images`
  });

  // Check heading structure
  const headings = html.match(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi) || [];
  const h1Count = (html.match(/<h1[^>]*>/gi) || []).length;
  checks.push({
    id: 'heading-structure',
    name: 'Missing heading structure',
    passed: h1Count === 1 && headings.length > 0,
    details: `Found ${h1Count} h1 elements and ${headings.length} total headings`
  });

  // Check for form labels
  const forms = html.match(/<form[^>]*>[\s\S]*?<\/form>/gi) || [];
  let formInputsWithoutLabels = 0;
  let totalFormInputs = 0;

  forms.forEach(form => {
    const inputs = form.match(/<input[^>]*type\s*=\s*["'](?!hidden|submit|button)[^"']*["'][^>]*>/gi) || [];
    const textareas = form.match(/<textarea[^>]*>/gi) || [];
    const selects = form.match(/<select[^>]*>/gi) || [];
    
    const allInputs = [...inputs, ...textareas, ...selects];
    totalFormInputs += allInputs.length;

    allInputs.forEach(input => {
      const idMatch = input.match(/id\s*=\s*["']([^"']+)["']/i);
      const ariaLabelMatch = input.match(/aria-label\s*=\s*["'][^"']+["']/i);
      const ariaLabelledByMatch = input.match(/aria-labelledby\s*=\s*["'][^"']+["']/i);
      
      if (idMatch) {
        const labelForInput = form.match(new RegExp(`<label[^>]*for\\s*=\\s*["']${idMatch[1]}["'][^>]*>`, 'i'));
        if (!labelForInput && !ariaLabelMatch && !ariaLabelledByMatch) {
          formInputsWithoutLabels++;
        }
      } else if (!ariaLabelMatch && !ariaLabelledByMatch) {
        formInputsWithoutLabels++;
      }
    });
  });

  checks.push({
    id: 'form-labels',
    name: 'Missing form labels',
    passed: totalFormInputs === 0 || formInputsWithoutLabels === 0,
    details: `${formInputsWithoutLabels} form inputs without labels out of ${totalFormInputs} total`
  });

  // Check for skip navigation
  const skipLinks = html.match(/<a[^>]*href\s*=\s*["']#[^"']*["'][^>]*>[\s\S]*?skip[\s\S]*?<\/a>/gi) || [];
  checks.push({
    id: 'skip-navigation',
    name: 'Missing skip navigation',
    passed: skipLinks.length > 0,
    details: `${skipLinks.length} skip navigation links found`
  });

  // Check for keyboard trap potential (basic check for pop-ups/modals)
  const modalElements = html.match(/<div[^>]*(?:modal|popup|overlay|dialog)[^>]*>/gi) || [];
  const ariaHiddenElements = html.match(/aria-hidden\s*=\s*["']true["']/gi) || [];
  checks.push({
    id: 'keyboard-trap-potential',
    name: 'Keyboard trap potential (pop-ups)',
    passed: modalElements.length === 0 || ariaHiddenElements.length > 0,
    details: `${modalElements.length} potential modal elements found`
  });

  // Basic color contrast check (simplified - checking for common patterns)
  const inlineStyles = html.match(/style\s*=\s*["'][^"']*["']/gi) || [];
  const lightTextOnLightBg = inlineStyles.filter(style => 
    style.includes('color') && style.includes('background') &&
    (style.includes('#fff') || style.includes('white')) &&
    (style.includes('#eee') || style.includes('#ddd') || style.includes('lightgray'))
  );
  checks.push({
    id: 'color-contrast',
    name: 'Low color contrast',
    passed: lightTextOnLightBg.length === 0,
    details: `${lightTextOnLightBg.length} potential low contrast elements found in inline styles`
  });

  return checks;
}

function calculateGrade(score: number): string {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function calculateRiskLevel(score: number, checks: AccessibilityCheck[]): 'Low' | 'Medium' | 'High' | 'Critical' {
  const failedChecks = checks.filter(check => !check.passed);
  
  if (score >= 85 && failedChecks.length <= 1) return 'Low';
  if (score >= 70 && failedChecks.length <= 3) return 'Medium';
  if (score >= 50) return 'High';
  return 'Critical';
}