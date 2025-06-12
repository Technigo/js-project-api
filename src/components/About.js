import React from 'react';
import styled from 'styled-components';

const Section = styled.section\`
  text-align: center;
\`;

const Paragraph = styled.p\`
  font-size: 1.2rem;
\`;

const About = () => (
  <Section>
    <h2>About Me</h2>
    <Paragraph>This is the about section of the portfolio.</Paragraph>
  </Section>
);

export default About;
