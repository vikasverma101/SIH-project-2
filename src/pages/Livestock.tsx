import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { apiService } from '../services/api';
import { Animal } from '../types';

const Livestock: React.FC = () => {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    aId: '',
    species: '',
    breed: '',
    age: '',
    vaccination: '',
    notes: '',
  });

  useEffect(() => {
    loadAnimals();
  }, []);

  const loadAnimals = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getAnimals();
      setAnimals(data);
    } catch (error) {
      setError('Failed to load animals');
      console.error('Load animals error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!formData.aId || !formData.species) {
      setError('Animal ID and Species are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await apiService.addAnimal(formData);
      setSuccess('Animal added successfully!');
      setFormData({
        aId: '',
        species: '',
        breed: '',
        age: '',
        vaccination: '',
        notes: '',
      });
      loadAnimals();
    } catch (error: any) {
      setError(error.message || 'Failed to add animal. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
          Livestock Registry
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage animals and health records.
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

      {/* Animals Table */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Animals
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Animal ID</TableCell>
                  <TableCell>Species</TableCell>
                  <TableCell>Breed</TableCell>
                  <TableCell>Age</TableCell>
                  <TableCell>Vaccination Status</TableCell>
                  <TableCell>Health Notes</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {animals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ color: 'text.secondary' }}>
                      No animals yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  animals.map((animal) => (
                    <TableRow key={animal.id} hover>
                      <TableCell>{animal.aId}</TableCell>
                      <TableCell>{animal.species}</TableCell>
                      <TableCell>{animal.breed || '-'}</TableCell>
                      <TableCell>{animal.age || '-'}</TableCell>
                      <TableCell>{animal.vaccination || '-'}</TableCell>
                      <TableCell>{animal.notes || '-'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add Animal Form */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3 }}>
            Add New Animal
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Animal ID"
                  value={formData.aId}
                  onChange={handleInputChange('aId')}
                  placeholder="e.g., COW-101"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Species"
                  value={formData.species}
                  onChange={handleInputChange('species')}
                  placeholder="e.g., Cattle"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Breed"
                  value={formData.breed}
                  onChange={handleInputChange('breed')}
                  placeholder="e.g., Holstein"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Age"
                  value={formData.age}
                  onChange={handleInputChange('age')}
                  placeholder="e.g., 3 years"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Vaccination History"
                  value={formData.vaccination}
                  onChange={handleInputChange('vaccination')}
                  placeholder="e.g., FMD up-to-date"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  value={formData.notes}
                  onChange={handleInputChange('notes')}
                  placeholder="Health notes"
                  multiline
                  rows={3}
                />
              </Grid>
            </Grid>
            <Box sx={{ mt: 3 }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={isSubmitting ? <CircularProgress size={20} /> : <AddIcon />}
                disabled={isSubmitting}
                sx={{ minWidth: 150 }}
              >
                {isSubmitting ? 'Adding...' : 'Add Animal'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Livestock;
