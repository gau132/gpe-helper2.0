import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

function Home({ className }) {
  return (
    <div className={className}>
      {/* Studio Cyclorama Hero */}
      <section className="gpe-hero">
        <div className="gpe-watermark" aria-hidden="true">
          <span>GPE</span>
          <span>HELPER</span>
        </div>

        <div className="gpe-container gpe-hero-inner">
          <div className="gpe-top-meta">
            <span className="mono-label">GPE / EXAM ARCHIVE — EST. 2018</span>
            <span className="mono-label">NYCU · C++ · PROBLEM ANALYTICS</span>
          </div>

          <div className="gpe-hero-split">
            <div>
              <span className="mono-label gpe-eyebrow">GPE HELPER 2.0</span>
              <h1 className="gpe-hero-title">程式檢定分析平台</h1>
              <p className="gpe-hero-desc">
                整合 2018 年以來 GPE 歷屆考題趨勢、AC 率與出現頻率統計，提供推薦度排序、多標籤篩選與離線題目快照瀏覽。
              </p>
              <div className="gpe-cta-row">
                <Link to="/problems" className="gpe-btn-primary">
                  題目資源庫 &rarr;
                </Link>
                <Link to="/exams" className="gpe-btn-secondary">
                  歷屆考試回顧 &rarr;
                </Link>
              </div>
            </div>

            <div className="gpe-hero-card">
              <div className="mono-label">INDEX SUMMARY</div>
              <div className="gpe-stat-grid">
                <div className="gpe-stat-cell">
                  <strong>2018–Now</strong>
                  <span>Exam Archive</span>
                </div>
                <div className="gpe-stat-cell">
                  <strong>100+</strong>
                  <span>Problems</span>
                </div>
                <div className="gpe-stat-cell">
                  <strong>AC · Freq</strong>
                  <span>Sorting Keys</span>
                </div>
                <div className="gpe-stat-cell">
                  <strong>Snapshots</strong>
                  <span>Offline Viewer</span>
                </div>
              </div>
            </div>
          </div>

          <div className="gpe-trust-strip">
            <div className="gpe-trust-item">
              <span className="gpe-trust-label">Crawler</span>
              <span className="gpe-trust-sub">pybin + lxml</span>
            </div>
            <div className="gpe-trust-item">
              <span className="gpe-trust-label">Multi-Tag Filter</span>
              <span className="gpe-trust-sub">AND / OR Query</span>
            </div>
            <div className="gpe-trust-item">
              <span className="gpe-trust-label">Local Favorites</span>
              <span className="gpe-trust-sub">Persistent State</span>
            </div>
            <div className="gpe-trust-item">
              <span className="gpe-trust-label">Static Deploy</span>
              <span className="gpe-trust-sub">GitHub Pages</span>
            </div>
          </div>
        </div>
      </section>

      {/* Matte Obsidian Navigation Band */}
      <section className="gpe-dark-band">
        <div className="gpe-container">
          <div className="gpe-section-head">
            <span className="mono-label gpe-dark-label">EXPLORE / MODULES</span>
            <h2>快速進入功能模組</h2>
          </div>

          <div className="gpe-module-grid">
            <Link to="/problems" className="gpe-module-card">
              <span className="mono-label gpe-dark-label">01 / DATABASE</span>
              <h3>全題目一覽</h3>
              <p>依推薦度、AC 率與 OnSite 出現次數排序，支援多標籤 AND/OR 交聯篩選與即時關鍵字搜尋。</p>
              <span className="gpe-module-link">ENTER &rarr;</span>
            </Link>

            <Link to="/exams" className="gpe-module-card">
              <span className="mono-label gpe-dark-label">02 / ARCHIVE</span>
              <h3>歷屆考試回顧</h3>
              <p>依年份展開每一場正式 GPE 檢定考題清單，快速掌握歷史出題分佈與答對率。</p>
              <span className="gpe-module-link">OPEN &rarr;</span>
            </Link>

            <a
              href="https://gpe3.acm-icpc.tw/"
              target="_blank"
              rel="noopener noreferrer"
              className="gpe-module-card"
            >
              <span className="mono-label gpe-dark-label">03 / JUDGE</span>
              <h3>官方評測系統</h3>
              <p>鎖定目標題型後，直接前往官方 GPE3 評測系統進行實戰提交與測資驗證。</p>
              <span className="gpe-module-link">EXTERNAL &#8599;</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default styled(Home)`
  .gpe-container {
    width: min(1360px, 100% - 48px);
    margin: 0 auto;
  }

  .gpe-hero {
    position: relative;
    overflow: hidden;
    padding-top: calc(var(--header-height) + 28px);
    background:
      radial-gradient(ellipse 68% 54% at 50% 48%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0) 70%),
      linear-gradient(180deg, var(--bg-studio-top) 0%, var(--bg-studio-mid) 56%, var(--bg-studio-bottom) 100%);
    border-bottom: 1px solid var(--line-hairline);
  }

  .gpe-hero::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(rgba(15, 17, 20, 0.032) 1px, transparent 1px),
      linear-gradient(90deg, rgba(15, 17, 20, 0.032) 1px, transparent 1px);
    background-size: 48px 48px;
  }

  .gpe-watermark {
    position: absolute;
    inset: 0;
    pointer-events: none;
    user-select: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-top: 48px;
    gap: 24px;
    z-index: 0;
  }

  .gpe-watermark span {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: clamp(8rem, 22vw, 20rem);
    line-height: 0.76;
    letter-spacing: -0.055em;
    color: rgba(15, 17, 20, 0.028);
  }

  .gpe-hero-inner {
    position: relative;
    z-index: 1;
  }

  .gpe-top-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--line-hairline);
  }

  .gpe-hero-split {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    align-items: center;
    gap: 48px;
    padding: 56px 0 48px;
  }

  .gpe-eyebrow {
    display: block;
    color: var(--accent);
    margin-bottom: 10px;
  }

  .gpe-hero-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(2.5rem, 5.2vw, 4.5rem);
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: var(--ink-primary);
  }

  .gpe-hero-desc {
    margin: 20px 0 0;
    font-size: 15px;
    line-height: 1.7;
    color: var(--ink-secondary);
    max-width: 46ch;
  }

  .gpe-cta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 20px;
    margin-top: 28px;
  }

  .gpe-btn-primary {
    display: inline-flex;
    align-items: center;
    padding: 10px 22px;
    border-radius: 2px;
    border: 1px solid var(--ink-primary);
    background: transparent;
    color: var(--ink-primary);
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-decoration: none;
    transition: background-color 150ms ease, color 150ms ease;
  }

  .gpe-btn-primary:hover {
    background: var(--ink-primary);
    color: #f2f4f6;
  }

  .gpe-btn-secondary {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--ink-secondary);
    text-decoration: none;
    border-bottom: 1px solid var(--line-strong);
    padding-bottom: 2px;
  }

  .gpe-btn-secondary:hover {
    color: var(--ink-primary);
    border-bottom-color: var(--ink-primary);
  }

  .gpe-hero-card {
    border: 1px solid var(--line-strong);
    background: rgba(255, 255, 255, 0.55);
    padding: 24px;
  }

  .gpe-stat-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1px;
    margin-top: 16px;
    background: var(--line-hairline);
    border: 1px solid var(--line-hairline);
  }

  .gpe-stat-cell {
    background: var(--bg-surface);
    padding: 20px 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .gpe-stat-cell strong {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 700;
    color: var(--accent);
    letter-spacing: -0.02em;
  }

  .gpe-stat-cell span {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--ink-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .gpe-trust-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-top: 1px solid var(--line-hairline);
  }

  .gpe-trust-item {
    padding: 20px 20px 24px 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    border-right: 1px solid var(--line-hairline);
    padding-left: 20px;
  }

  .gpe-trust-item:first-child {
    padding-left: 0;
  }

  .gpe-trust-item:last-child {
    border-right: none;
  }

  .gpe-trust-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-primary);
  }

  .gpe-trust-sub {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.04em;
    color: var(--ink-muted);
    text-transform: uppercase;
  }

  /* Dark Engineering Band */
  .gpe-dark-band {
    background: var(--bg-dark);
    color: var(--ink-dark-primary);
    padding: 80px 0;
  }

  .gpe-dark-label {
    color: var(--ink-dark-secondary);
  }

  .gpe-section-head h2 {
    margin: 8px 0 36px;
    font-family: var(--font-display);
    font-size: clamp(1.75rem, 2.8vw, 2.25rem);
    font-weight: 600;
    color: var(--ink-dark-primary);
  }

  .gpe-module-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1px;
    background: var(--line-dark);
    border: 1px solid var(--line-dark);
  }

  .gpe-module-card {
    background: var(--bg-dark);
    padding: 32px 28px;
    text-decoration: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: background-color 180ms ease;
  }

  .gpe-module-card:hover {
    background: var(--bg-dark-card);
  }

  .gpe-module-card h3 {
    margin: 4px 0 0;
    font-size: 20px;
    font-weight: 600;
    color: var(--ink-dark-primary);
  }

  .gpe-module-card p {
    margin: 0;
    font-size: 14px;
    line-height: 1.65;
    color: var(--ink-dark-secondary);
    flex: 1;
  }

  .gpe-module-link {
    margin-top: 12px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--accent-light);
  }

  @media (max-width: 900px) {
    .gpe-hero-split,
    .gpe-module-grid {
      grid-template-columns: 1fr;
    }
    .gpe-trust-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .gpe-trust-item:nth-child(2n) {
      border-right: none;
    }
    .gpe-trust-item:nth-child(3) {
      padding-left: 0;
    }
  }
`;
