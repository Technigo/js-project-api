import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle\`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Arial', sans-serif;
    background-color: #f5f5f5;
    color: #333;
  }

  section {
    padding: 2rem;
  }
\`;

export default GlobalStyles;
