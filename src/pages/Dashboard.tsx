import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  BugReport as BugReportIcon,
  LocalHospital as LocalHospitalIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { DashboardStats, Treatment } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTreatments, setRecentTreatments] = useState<Treatment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsData, treatmentsData] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getTreatments(),
      ]);
      
      setStats(statsData);
      setRecentTreatments(treatmentsData.slice(0, 10));
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Dashboard load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getWithdrawalEndDate = (dateString: string) => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + 5); // 5-day withdrawal period
    return date.toLocaleDateString();
  };

  const isWithdrawalSafe = (dateString: string) => {
    const date = new Date(dateString);
    const withdrawalEnd = new Date(date);
    withdrawalEnd.setDate(withdrawalEnd.getDate() + 5);
    return new Date() >= withdrawalEnd;
  };

  const statCards = [
    {
      title: 'Total Animals',
      value: stats?.totalAnimals || 0,
      icon: <LocalHospitalIcon />,
      color: 'primary',
    },
    {
      title: 'Total Treatments',
      value: stats?.totalTreatments || 0,
      icon: <TrendingUpIcon />,
      color: 'success',
    },
    {
      title: 'Active Alerts',
      value: stats?.activeAlerts || 0,
      icon: <WarningIcon />,
      color: 'warning',
    },
    {
      title: 'MRL Violations',
      value: stats?.mrlViolations || 0,
      icon: <BugReportIcon />,
      color: 'error',
    },
  ];

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Overview of treatments, alerts, and compliance.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3,
                },
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 2,
                      bgcolor: `${stat.color}.light`,
                      color: `${stat.color}.main`,
                      mr: 2,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Typography variant="h6" color="text.secondary">
                    {stat.title}
                  </Typography>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 800, color: `${stat.color}.main` }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Sample Chart */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            AMU Usage (Sample)
          </Typography>
          <Box sx={{ height: 200, display: 'flex', alignItems: 'end', justifyContent: 'center', gap: 2 }}>
            {[60, 80, 45, 90, 70].map((height, index) => (
              <Box
                key={index}
                sx={{
                  width: 40,
                  height: height,
                  bgcolor: 'primary.light',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'end',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                {height}
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Recent Activities
            </Typography>
            <Button
              variant="outlined"
              onClick={() => navigate('/amu-logging')}
              size="small"
            >
              Add New
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Animal ID</TableCell>
                  <TableCell>Drug</TableCell>
                  <TableCell>Dose</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Withdrawal End</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentTreatments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ color: 'text.secondary' }}>
                      No activities yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentTreatments.map((treatment) => {
                    const isSafe = isWithdrawalSafe(treatment.date);
                    return (
                      <TableRow key={treatment.id} hover>
                        <TableCell>{treatment.animalId}</TableCell>
                        <TableCell>{treatment.drugName}</TableCell>
                        <TableCell>{treatment.dose}</TableCell>
                        <TableCell>{formatDate(treatment.date)}</TableCell>
                        <TableCell>{getWithdrawalEndDate(treatment.date)}</TableCell>
                        <TableCell>
                          <Chip
                            label={isSafe ? 'Safe' : 'In Withdrawal'}
                            color={isSafe ? 'success' : 'error'}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
