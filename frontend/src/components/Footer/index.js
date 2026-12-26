import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import ScrollTop from './ScrollTop';

function Footer({ className }) {
  const [nearTop, setNearTop] = useState(true);
  useEffect(() => {
    const onScroll = () => {
      setNearTop(window.pageYOffset < 150);
    };
    window.addEventListener('scroll', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const onScrollTop = useCallback(() => {
    window.scroll({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <footer className={className}>
      <div className="gpe-footer-inner">
        <span className="gpe-footer-left">
          GPE Helper &nbsp;·&nbsp; ©
          {' '}
          {new Date().getFullYear()}
          {' '}
          Hau-Je Gau
        </span>
        <span className="gpe-footer-right">
          Based on setsal/GPE-Helper &nbsp;·&nbsp;
          {' '}
          <a href="https://github.com/gau132/gpe-helper2.0" target="_blank" rel="noopener noreferrer">
            GitHub &#8599;
          </a>
        </span>
      </div>
      <ScrollTop onClick={onScrollTop} show={!nearTop} />
    </footer>
  );
}

export default styled(Footer)`
  background: var(--bg-canvas);
  border-top: 1px solid var(--line-hairline);
  padding: 24px 0;

  .gpe-footer-inner {
    width: min(1360px, 100% - 48px);
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.04em;
    color: var(--ink-muted);
  }

  .gpe-footer-left {
    color: var(--ink-secondary);
  }

  a {
    color: var(--ink-secondary);
    text-decoration: none;
    border-bottom: 1px solid var(--line-strong);
  }

  a:hover {
    color: var(--ink-primary);
    border-bottom-color: var(--ink-primary);
  }
`;
