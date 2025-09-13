import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Grid,
} from '@mui/material';
import { Info as InfoIcon, Group as GroupIcon, Assignment as AssignmentIcon } from '@mui/icons-material';

const About: React.FC = () => {
  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          About the Digital Farm Management Portal
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Web portal for responsible Antimicrobial Usage (AMU) and Maximum Residue Limits (MRL) compliance, designed to reduce AMR risks.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <InfoIcon sx={{ mr: 2, color: 'primary.main' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Purpose
                </Typography>
              </Box>
              <Typography variant="body1" paragraph>
                The portal helps farmers, veterinarians, regulators, and policymakers track antimicrobial treatments in livestock. It promotes MRL compliance to protect public health with clear records, withdrawal alerts, and analytics.
              </Typography>
              <Typography variant="body1" paragraph>
                Our mission is to provide a comprehensive digital solution that ensures responsible antimicrobial usage while maintaining the highest standards of animal welfare and food safety.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <GroupIcon sx={{ mr: 2, color: 'primary.main' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Team
                </Typography>
              </Box>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Team Name"
                    secondary="TECH TITANS"
                    primaryTypographyProps={{ fontWeight: 600 }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Team ID"
                    secondary="21355"
                    primaryTypographyProps={{ fontWeight: 600 }}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <AssignmentIcon sx={{ mr: 2, color: 'primary.main' }} />
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Problem Statement
                </Typography>
              </Box>
              <Typography variant="body1" paragraph>
                Build a digital system to record Antimicrobial Usage (AMU), ensure MRL compliance, and generate alerts for withdrawal periods to minimize residues in animal products.
              </Typography>
              <Typography variant="body1" paragraph>
                The system addresses the critical need for:
              </Typography>
              <List>
                <ListItem>
                  <ListItemText primary="• Accurate tracking of antimicrobial treatments" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="• Automated withdrawal period calculations" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="• Real-time compliance monitoring" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="• Comprehensive reporting and analytics" />
                </ListItem>
                <ListItem>
                  <ListItemText primary="• Integration with regulatory requirements" />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
                Key Features
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                      🛡️ AMU Logging
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Comprehensive treatment recording
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                      📊 MRL Compliance
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Automated compliance monitoring
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                      ⚠️ Withdrawal Alerts
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Real-time safety notifications
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                      📈 Real-time Dashboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Live analytics and insights
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default About;
