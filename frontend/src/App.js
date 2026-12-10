import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import ReactGA from 'react-ga'; // Google Analytics
import {
  Header, Footer, Home, NoMatch, Exams, Problems, ProblemSnapshots,
} from './components';
import { markFavorites, readFavorites } from './utils/problems';
import './App.css';
import 'semantic-ui-css/semantic.min.css';

function App() {
  const [data, setData] = useState({
    ExamData: null,
    ProblemData: null,
  });

  const fetchData = () => {
    Promise.all([
      fetch(`${process.env.PUBLIC_URL}/exams.json`),
      fetch(`${process.env.PUBLIC_URL}/problems.json`),
    ])
      .then(([res1, res2]) => Promise.all([res1.json(), res2.json()]))
      .then(([data1, data2]) => {
        setData({ ExamData: data1, ProblemData: markFavorites(data2, readFavorites()) });
      }).catch((error) => {
        console.log(error);
        console.log('Fetch Data Error!');
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    ReactGA.initialize('UA-143810313-2');
    ReactGA.pageview(window.location.pathname + window.location.search);
  });

  return (
    <Router basename={process.env.PUBLIC_URL}>
      <div id="myContainer">
        <Header />
        <div id="main-content">
          <Switch>
            <Route exact path="/" component={Home} />
            <Route path="/exams" render={() => <Exams ExamData={data.ExamData} />} />
            <Route
              exact
              path="/problems"
              render={() => (
                // Remount once when data arrives so the list initialises from it.
                <Problems key={data.ProblemData ? 'ready' : 'loading'} ProblemData={data.ProblemData} />
              )}
            />
            <Route path="/problems/:id" render={() => <ProblemSnapshots />} />
            <Route path="*" component={NoMatch} />
          </Switch>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
