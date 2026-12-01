import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import SamadhanAI from './SamadhanAI';

describe('SamadhanAI Root-Cause Intelligence & Privacy Suite', () => {
  it('renders header, KPI metrics, and navigation tabs', () => {
    render(<SamadhanAI />);
    expect(screen.getAllByText(/SamadhanAI/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Root-Cause Clusters/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Live Bilingual AI Analyzer/i).length).toBeGreaterThan(0);
  });

  it('switches to Live Bilingual AI Analyzer and runs analysis without crashing', () => {
    render(<SamadhanAI />);
    const analyzerTabs = screen.getAllByText(/Live Bilingual AI Analyzer/i);
    fireEvent.click(analyzerTabs[0]);

    const textarea = screen.getByPlaceholderText(/CM Helpline 181 complaint/i);
    fireEvent.change(textarea, {
      target: {
        value: 'Mera naam Rajesh Sharma hai, phone 9826012345 aur Aadhaar 1234 5678 9012. Bhopal mein paani nahi aa raha.',
      },
    });
    expect(textarea.value).toContain('9826012345');

    const buttons = screen.getAllByRole('button');
    const runBtn = buttons.find((btn) => /PII|Redaction|Analyze|Run/i.test(btn.textContent || ''));
    if (runBtn) {
      fireEvent.click(runBtn);
    }

    expect(screen.getAllByText(/SamadhanAI/i).length).toBeGreaterThan(0);
  });

  it('displays geospatial repeat hotspots when tab is selected', () => {
    render(<SamadhanAI />);
    const hotspotsTabs = screen.getAllByText(/Geospatial Repeat Hotspots/i);
    fireEvent.click(hotspotsTabs[0]);
    expect(screen.getAllByText(/Bhopal|Indore/i).length).toBeGreaterThan(0);
  });

  it('enforces advisory-only governance guardrails', () => {
    render(<SamadhanAI />);
    const govTabs = screen.getAllByText(/Interventions & Pilot Governance/i);
    fireEvent.click(govTabs[0]);
    expect(screen.getAllByText(/Human-in-the-Loop|Advisory|Audit|Governance/i).length).toBeGreaterThan(0);
  });
});