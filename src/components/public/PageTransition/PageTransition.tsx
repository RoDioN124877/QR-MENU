import type { PropsWithChildren } from 'react';
import { useLocation } from 'react-router-dom';
import styles from './PageTransition.module.scss';

export const PageTransition = ({ children }: PropsWithChildren) => {
  const location = useLocation();

  return (
    <div key={location.pathname} className={styles.pageTransition}>
      {children}
    </div>
  );
};