import React, { useState, useCallback } from 'react';
import styled from 'styled-components';
import {
  Container,
  Accordion,
  Icon,
} from 'semantic-ui-react';
import Problem from './Problem';

function Exams({ className, ExamData }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleClick = useCallback((e, titleProps) => {
    const { index } = titleProps;
    setActiveIndex((prevIndex) => (prevIndex === index ? -1 : index));
  }, []);

  return (
    <div className={className}>
      <div className="exams-header">
        <Container>
          <div className="mono-label">HOME / ARCHIVE</div>
          <h1 className="main-title">歷屆考試回顧</h1>
          <p className="sub-desc">依年份展開每一場正式 GPE 檢定，點擊欄位名稱即可排序。</p>
        </Container>
      </div>

      <Container className="accordion-container">
        <Accordion fluid className="studio-accordion">
          {ExamData
            && Object.keys(ExamData).sort((a, b) => b - a).map((key, i) => (
              <div key={key} className="accordion-item">
                <Accordion.Title
                  active={activeIndex === i}
                  index={i}
                  onClick={handleClick}
                  className="custom-title"
                >
                  <div className="title-content">
                    <Icon name={activeIndex === i ? 'minus' : 'plus'} />
                    <span className="exam-time">{ExamData[key].examTime}</span>
                    <span className="exam-name">{ExamData[key].examName}</span>
                  </div>
                </Accordion.Title>
                <Accordion.Content active={activeIndex === i} className="custom-content">
                  <Problem problems={ExamData[key].problems} />
                </Accordion.Content>
              </div>
            ))}
        </Accordion>
      </Container>
    </div>
  );
}

export default styled(Exams)`
  background: var(--bg-canvas);
  min-height: 100vh;

  .exams-header {
    background: linear-gradient(180deg, var(--bg-studio-top) 0%, var(--bg-canvas) 100%);
    border-bottom: 1px solid var(--line-hairline);
    padding: calc(var(--header-height) + 44px) 0 36px;
    margin-bottom: 32px;
  }

  .main-title {
    font-family: var(--font-display);
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--ink-primary);
    margin: 8px 0 8px;
  }

  .sub-desc {
    margin: 0;
    font-size: 14px;
    color: var(--ink-secondary);
  }

  .accordion-container {
    padding-bottom: 80px;
  }

  .studio-accordion {
    border: 1px solid var(--line-hairline) !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: var(--bg-surface) !important;
  }

  .accordion-item {
    border-bottom: 1px solid var(--line-hairline);
  }

  .accordion-item:last-child {
    border-bottom: none;
  }

  .custom-title {
    padding: 20px 24px !important;
    background: var(--bg-surface) !important;
    transition: background-color 140ms ease !important;
  }

  .custom-title:hover {
    background: var(--bg-white) !important;
  }

  .title-content {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .title-content i {
    color: var(--accent);
    font-size: 0.75rem;
    margin: 0;
  }

  .exam-time {
    font-family: var(--font-mono);
    font-weight: 500;
    color: var(--ink-muted);
    font-size: 12px;
    min-width: 96px;
  }

  .exam-name {
    font-weight: 600;
    color: var(--ink-primary);
    font-size: 15px;
  }

  .custom-content {
    padding: 0 24px 24px !important;
    background: var(--bg-white) !important;
    border-top: 1px solid var(--line-hairline);
  }
`;
