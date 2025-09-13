import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { Treatment } from '../types';

const AMULogging: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    animalId: '',
    drugName: '',
    dose: '',
    frequency: '',
    reason: '',
    date: '',
  });

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!formData.animalId || !formData.drugName || !formData.dose || 
        !formData.frequency || !formData.reason || !formData.date) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await apiService.addTreatment(formData);
      setSuccess('Record saved successfully!');
      
      // Calculate withdrawal end date
      const treatmentDate = new Date(formData.date);
      const withdrawalEnd = new Date(treatmentDate);
      withdrawalEnd.setDate(withdrawalEnd.getDate() + 5);
      
      alert(`Treatment saved. Withdrawal ends on ${withdrawalEnd.toLocaleDateString()}.`);
      
      setFormData({
        animalId: '',
        drugName: '',
        dose: '',
        frequency: '',
        reason: '',
        date: '',
      });
    } catch (error: any) {
      setError(error.message || 'Failed to save treatment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          AMU Logging
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Record antimicrobial treatments for animals.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Animal ID"
                  value={formData.animalId}
                  onChange={handleInputChange('animalId')}
                  placeholder="e.g., COW-101"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Drug Name"
                  value={formData.drugName}
                  onChange={handleInputChange('drugName')}
                  placeholder="e.g., Oxytetracycline"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Dosage"
                  value={formData.dose}
                  onChange={handleInputChange('dose')}
                  placeholder="e.g., 10 mg/kg"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Frequency"
                  value={formData.frequency}
                  onChange={handleInputChange('frequency')}
                  placeholder="e.g., Once daily"
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason for Use"
                  value={formData.reason}
                  onChange={handleInputChange('reason')}
                  placeholder="Clinical justification"
                  multiline
                  rows={4}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date of Administration"
                  type="date"
                  value={formData.date}
                  onChange={handleInputChange('date')}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  required
                />
              </Grid>
            </Grid>
            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={isSubmitting ? <CircularProgress size={20} /> : <SaveIcon />}
                disabled={isSubmitting}
                sx={{ minWidth: 150 }}
              >
                {isSubmitting ? 'Saving...' : 'Save Record'}
              </Button>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/dashboard')}
              >
                Back to Dashboard
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AMULogging;
