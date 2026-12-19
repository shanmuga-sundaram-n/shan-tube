import { useEffect, useState } from 'react';
import { api } from '../api.js';

export function useLists() {
  const [lists, setLists] = useState([]);
  useEffect(() => {
    api('/lists').then(setLists).catch(() => {});
  }, []);
  return lists;
}
