import React from 'react';
import { Box, Typography, Container } from '@mui/material';

const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'grey.50',
        borderTop: 1,
        borderColor: 'divider',
        py: 3,
        mt: 'auto',
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Team: <strong>TECH TITANS</strong> • Contact: contact@example.com
          </Typography>
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Digital Farm Management Portal
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
