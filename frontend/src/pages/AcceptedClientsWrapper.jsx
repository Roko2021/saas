// src/components/AcceptedClientsWrapper.jsx

import React from 'react';
import { useParams } from 'react-router-dom';
import AcceptedClients from './AcceptedClients';

const AcceptedClientsWrapper = ({ token }) => {
    console.log('hi')
  const { apartmentId } = useParams();
  return <AcceptedClients apartmentId={apartmentId} token={token} />;
};

export default AcceptedClientsWrapper;
