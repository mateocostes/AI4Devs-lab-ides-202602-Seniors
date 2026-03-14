import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <main id="main-content" className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>LTI — Sistema ATS</h1>
        <p className={styles.subtitle}>Panel del Reclutador</p>
      </header>

      <div className={styles.actions}>
        <button
          className={styles.btnPrimary}
          onClick={() => navigate('/candidates/new')}
          aria-label="Añadir nuevo candidato al sistema"
        >
          <span className={styles.icon} aria-hidden="true">+</span>
          Añadir Candidato
        </button>
      </div>
    </main>
  );
};

export default Dashboard;
