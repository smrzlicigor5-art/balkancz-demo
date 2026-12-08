// React iz npm paketa, izložen kao globalna varijabla jer ga postojeći kod koristi tako (React.useState, ReactDOM.createRoot).
import * as React from 'react';
import * as ReactDOMClient from 'react-dom/client';
window.React = React;
window.ReactDOM = ReactDOMClient;
