import React, { useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { Modal } from 'semantic-ui-react';
import parse from 'html-react-parser';
import './style.css';

function ProblemSnapshots({ modalData, handleStatusCallback }) {
  const { id } = useParams();
  const history = useHistory();
  const [data, setData] = useState({ content: '', code: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  const isModal = !!modalData;
  const problemId = isModal ? modalData.id : id;
  const passedName = isModal ? (modalData.name || '') : '';
  const visible = isModal ? modalData.visible : true;
  const [extractedTitle, setExtractedTitle] = useState('');

  function formatHeaderTitle(pid, rawTitle) {
    const cleaned = (rawTitle || '')
      .replace(new RegExp(`^\\s*${pid}\\s*[:\\-–—]?\\s*`), '')
      .trim();
    return cleaned ? `${pid} - ${cleaned}` : String(pid || '');
  }

  function parseData(jsonObject) {
    const rawContent = jsonObject.content || '';
    const updatedContent = rawContent.replace(
      /src="\//g,
      `src="${process.env.PUBLIC_URL}/`,
    );
    const headingMatch = rawContent.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
    const fallbackTitle = headingMatch
      ? headingMatch[1].replace(/<[^>]+>/g, '').trim()
      : '';
    setExtractedTitle(fallbackTitle);
    setData({
      content: updatedContent,
      code: jsonObject.code || '',
    });
    setLoading(false);
  }

  const displayTitle = formatHeaderTitle(problemId, passedName || extractedTitle);

  useEffect(() => {
    if (problemId) {
      setLoading(true);
      setError(false);
      setCopied(false);
      fetch(`${process.env.PUBLIC_URL}/question_snapshots/contents/${problemId}.json`)
        .then((res) => {
          if (!res.ok) throw new Error('Problem not found');
          return res.json();
        })
        .then((json) => {
          parseData(json);
        })
        .catch(() => {
          setError(true);
          setLoading(false);
        });
    }
  }, [problemId]);

  const handleCopy = () => {
    if (!data.code) return;
    navigator.clipboard.writeText(data.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const renderDescription = () => {
    if (loading) return <div className="snap-empty">Loading...</div>;
    if (error) return <div className="snap-empty">找不到此題目快照。</div>;
    return <div className="snap-problem-html">{parse(data.content)}</div>;
  };

  const renderSolution = () => {
    if (loading) return <div className="snap-empty snap-empty--dark">Loading...</div>;
    if (data.code) {
      return (
        <pre className="snap-code-block">
          <code>{data.code}</code>
        </pre>
      );
    }
    return <div className="snap-empty snap-empty--dark">尚無解答程式碼。</div>;
  };

  const body = (
    <div className="snap-grid">
      <section className="snap-col">
        <div className="snap-col-head">
          <span>PROBLEM</span>
        </div>
        <div className="snap-panel snap-panel--light">
          {renderDescription()}
        </div>
      </section>

      <section className="snap-col">
        <div className="snap-col-head snap-col-head--between">
          <span>CODE</span>
          {data.code && (
            <button type="button" className="snap-copy-btn" onClick={handleCopy}>
              {copied ? 'COPIED ✓' : 'COPY'}
            </button>
          )}
        </div>
        <div className="snap-panel snap-panel--dark">
          {renderSolution()}
        </div>
      </section>
    </div>
  );

  if (!isModal) {
    return (
      <div className="snap-standalone">
        <div className="snap-standalone-inner">
          <div className="snap-top-bar">
            <button type="button" className="snap-back-btn" onClick={() => history.push('/problems')}>
              &larr; 題目一覽
            </button>
            <span className="snap-id-tag">
              {displayTitle}
            </span>
          </div>
          {body}
        </div>
      </div>
    );
  }

  return (
    <Modal
      centered
      closeIcon
      onClose={() => handleStatusCallback(false)}
      onOpen={() => handleStatusCallback(true)}
      open={visible}
      size="large"
      className="snap-modal"
    >
      <div className="snap-modal-head">
        <span className="snap-id-tag">
          {displayTitle}
        </span>
      </div>
      <div className="snap-modal-body">
        {body}
      </div>
    </Modal>
  );
}

export default ProblemSnapshots;
