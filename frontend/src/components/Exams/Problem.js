import React, { useReducer, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import {
  Header,
  Table,
  Label,
} from 'semantic-ui-react';
import _ from 'lodash';

import ProblemSnapshots from '../ProblemSnapshots';

const problemReducer = (state, action) => {
  switch (action.type) {
    case 'CHANGE_SORT':
      if (state.column === action.column) {
        return {
          column: action.column,
          data: state.data.slice().reverse(),
          direction:
            state.direction === 'ascending' ? 'descending' : 'ascending',
        };
      }

      return {
        column: action.column,
        data: _.sortBy(state.data, [action.column]).reverse(),
        direction: 'descending',
      };
    default:
      throw new Error();
  }
};

const Problem = ({
  className, problems,
}) => {
  const [modalSnapshotData, setModal] = useState({
    visible: false,
    id: null,
    name: '',
  });

  const [state, dispatch] = useReducer(problemReducer, {
    column: null,
    data: problems,
    direction: null,
  });

  function handleModalStatusCallback(status) {
    setModal({
      visible: status,
      id: null,
      name: '',
    });
  }

  return (
    <div className={className}>
      <Table sortable celled padded className="exam-problem-table">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell singleLine>PROBLEM</Table.HeaderCell>
            <Table.HeaderCell
              sorted={state.column === 'AcceptRate' ? state.direction : null}
              onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'AcceptRate' })}
              textAlign="right"
            >
              AC RATE
            </Table.HeaderCell>
            <Table.HeaderCell
              sorted={state.column === 'onsite' ? state.direction : null}
              onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'onsite' })}
              textAlign="right"
            >
              ONSITE
            </Table.HeaderCell>
            <Table.HeaderCell
              sorted={state.column === 'access' ? state.direction : null}
              onClick={() => dispatch({ type: 'CHANGE_SORT', column: 'access' })}
              textAlign="right"
            >
              ACCESS
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {state.data.map((problem) => (
            <Table.Row key={problem.pid}>
              <Table.Cell>
                <div className="problem-cell-content">
                  <Link
                    to={`/problems/${problem.pid}`}
                    className="problem-name"
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({
                        visible: true,
                        id: problem.pid,
                        name: problem.name,
                      });
                    }}
                  >
                    {problem.name}
                  </Link>
                  <div className="category">
                    {problem.category.map((item) => (
                      <Label circular color="grey" size="mini" key={item}>
                        {item}
                      </Label>
                    ))}
                  </div>
                </div>
              </Table.Cell>
              <Table.Cell textAlign="right">
                <Header as="h5">
                  {problem.AcceptRate}
                  %
                  <Header.Subheader>
                    {problem.ACs}
                    /
                    {problem.subs}
                  </Header.Subheader>
                </Header>
              </Table.Cell>
              <Table.Cell textAlign="right">
                {problem.onsite}
              </Table.Cell>
              <Table.Cell textAlign="right">
                {problem.access}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {modalSnapshotData.visible
        ? (
          <ProblemSnapshots
            modalData={modalSnapshotData}
            handleStatusCallback={(s) => { handleModalStatusCallback(s); }}
          />
        )
        : null}
    </div>
  );
};

export default styled(Problem)`
  .exam-problem-table {
    border: 1px solid var(--line-hairline) !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  .exam-problem-table thead th {
    background: var(--bg-surface) !important;
    color: var(--ink-muted) !important;
    font-family: var(--font-mono) !important;
    font-size: 11px !important;
    font-weight: 500 !important;
    letter-spacing: 0.06em !important;
    border-bottom: 1px solid var(--line-hairline) !important;
  }

  .problem-cell-content {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .problem-name {
    font-size: 14px;
    font-weight: 600;
    color: var(--ink-primary);
    text-decoration: none;
    white-space: nowrap;
  }

  .problem-name:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .category {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
  }

  .category .ui.label {
    border-radius: 2px !important;
    background: var(--accent-soft) !important;
    color: var(--accent) !important;
    font-family: var(--font-mono) !important;
    font-size: 10px !important;
    font-weight: 500 !important;
    padding: 3px 7px !important;
  }

  @media only screen and (max-width: 768px) {
    .problem-cell-content {
      flex-direction: column;
      align-items: flex-start;
      gap: 5px;
    }
  }
`;
