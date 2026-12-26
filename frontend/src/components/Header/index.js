import React from 'react';
import styled from 'styled-components';
import { Link, useLocation } from 'react-router-dom';

function Header({ className }) {
  const { pathname } = useLocation();
  const isProblems = pathname.startsWith('/problems');
  const isExams = pathname.startsWith('/exams');

  return (
    <header className={className}>
      <div className="gpe-header-inner">
        <div className="gpe-header-left">
          <Link to="/" className="gpe-brand">
            GPE
            <span className="gpe-brand-dot">.</span>
            LAB
          </Link>
        </div>

        <nav className="gpe-nav" aria-label="Primary">
          <Link to="/problems" className={`gpe-nav-link ${isProblems ? 'is-active' : ''}`}>
            題目一覽
          </Link>
          <Link to="/exams" className={`gpe-nav-link ${isExams ? 'is-active' : ''}`}>
            考試回顧
          </Link>
        </nav>

        <div className="gpe-header-right">
          <a
            href="https://gpe3.acm-icpc.tw/"
            target="_blank"
            rel="noopener noreferrer"
            className="gpe-ext-link"
          >
            GPE3 &#8599;
          </a>
          <a
            href="https://github.com/gau132/gpe-helper2.0"
            target="_blank"
            rel="noopener noreferrer"
            className="gpe-ext-link"
          >
            GitHub &#8599;
          </a>
          <span className="gpe-sep" aria-hidden="true" />
          <a
            href="https://gau132.github.io/personal_page/"
            className="gpe-ext-link gpe-back-home"
          >
            &larr; GAU.LAB
          </a>
        </div>
      </div>
    </header>
  );
}

export default styled(Header)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: var(--header-height);
  display: flex;
  align-items: center;
  background-color: rgba(215, 219, 224, 0.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line-hairline);

  .gpe-header-inner {
    width: min(1360px, 100% - 48px);
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .gpe-brand {
    font-family: var(--font-display);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: var(--ink-primary);
    text-decoration: none;
    white-space: nowrap;
  }

  .gpe-brand-dot {
    color: var(--accent);
  }

  .gpe-nav {
    display: flex;
    align-items: center;
    gap: 28px;
  }

  .gpe-nav-link {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: var(--ink-secondary);
    text-decoration: none;
    padding: 4px 0;
    border-bottom: 1.5px solid transparent;
    transition: color 150ms ease, border-color 150ms ease;
    white-space: nowrap;
  }

  .gpe-nav-link:hover,
  .gpe-nav-link.is-active {
    color: var(--ink-primary);
    border-bottom-color: var(--ink-primary);
  }

  .gpe-header-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .gpe-sep {
    width: 1px;
    height: 12px;
    background: var(--line-strong);
  }

  .gpe-ext-link {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.05em;
    color: var(--ink-secondary);
    text-decoration: none;
    padding-bottom: 1px;
    border-bottom: 1px solid transparent;
    white-space: nowrap;
    transition: color 150ms ease, border-color 150ms ease;
  }

  .gpe-ext-link:hover {
    color: var(--ink-primary);
    border-bottom-color: var(--accent);
  }

  .gpe-back-home {
    color: var(--accent);
  }

  @media (max-width: 760px) {
    .gpe-ext-link:not(.gpe-back-home),
    .gpe-sep {
      display: none;
    }
    .gpe-header-inner {
      width: calc(100% - 32px);
      gap: 12px;
    }
    .gpe-nav {
      gap: 16px;
    }
  }
`;
