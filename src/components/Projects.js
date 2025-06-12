import React from 'react';
import styled from 'styled-components';

const Section = styled.section\`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
\`;

const ProjectCard = styled.div\`
  width: 100%;
  max-width: 320px;
  margin-left: auto;
  margin-right: auto;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;

  @media (max-width: 380px) {
    max-width: 220px;
  }
\`;

const Projects = () => (
  <Section>
    <ProjectCard>
      <h3>Project One</h3>
      <p>This is a description of the first project.</p>
    </ProjectCard>
    <ProjectCard>
      <h3>Project Two</h3>
      <p>This is a description of the second project.</p>
    </ProjectCard>
  </Section>
);

export default Projects;
