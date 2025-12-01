import React, { useState, useEffect } from 'react';
import { Container, Typography, TextField, Button, Card, CardContent } from '@mui/material';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [users, setUsers] = useState([]);
  const [newRfid, setNewRfid] = useState('');
  const [newName, setNewName] = useState('');
  const [testRfid, setTestRfid] = useState('');
  const [result, setResult] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users`);
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const addUser = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rfid_uid: newRfid, name: newName })
      });
      await response.json();
      setNewRfid('');
      setNewName('');
      fetchUsers();
    } catch (error) {
      console.error('Failed to add user:', error);
    }
  };

  const testAccess = async () => {
    try {
      const response = await fetch(`${API_URL}/api/device/access-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ device_id: 'test_door', rfid_uid: testRfid })
      });
      const data = await response.json();
      setResult(data.access_granted ? 
        `✅ Access GRANTED for ${data.user.name}` : 
        `❌ Access DENIED: ${data.message}`
      );
    } catch (error) {
      setResult(`Error: ${error.message}`);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h3" gutterBottom>
        Access Control System
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>Add New User</Typography>
          <TextField 
            label="RFID UID" 
            value={newRfid}
            onChange={(e) => setNewRfid(e.target.value)}
            sx={{ mr: 2 }}
          />
          <TextField 
            label="Name" 
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            sx={{ mr: 2 }}
          />
          <Button variant="contained" onClick={addUser}>
            Add User
          </Button>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>Test RFID Access</Typography>
          <TextField 
            label="Enter RFID to test" 
            value={testRfid}
            onChange={(e) => setTestRfid(e.target.value)}
            sx={{ mr: 2 }}
          />
          <Button variant="contained" color="primary" onClick={testAccess}>
            Test Access
          </Button>
          {result && (
            <Typography variant="body1" sx={{ mt: 2, color: result.includes('GRANTED') ? 'green' : 'red' }}>
              {result}
            </Typography>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>Registered Users ({users.length})</Typography>
          {users.map(user => (
            <div key={user.id} style={{ marginBottom: 8 }}>
              <strong>{user.name}</strong>: {user.rfid_uid}
            </div>
          ))}
        </CardContent>
      </Card>
    </Container>
  );
}

export default App;