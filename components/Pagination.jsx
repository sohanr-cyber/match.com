import React from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Pagination.module.css'
import Pagination from '@mui/material/Pagination'
import Stack from '@mui/material/Stack'

const Pages = ({ totalPages, currentPage }) => {
  const router = useRouter()
  const updateRoute = page => {
    router.push({ pathname: '/profile', query: { ...router.query, page } })
  }

  return (
    <div className={styles.flex}>
      <Stack spacing={2}>
        <Pagination
          count={Math.max(1, Number(totalPages) || 1)}
          shape='rounded'
          variant='outlined'
          siblingCount={0}
          boundaryCount={1}
          color='primary'
          page={Math.max(1, Number(router.query.page || currentPage) || 1)}
          onChange={(event, newPage) => updateRoute(newPage)}
          aria-label={router.locale === 'bn' ? 'প্রোফাইলের পৃষ্ঠা নির্বাচন' : 'Profile result pages'}
          getItemAriaLabel={(type, page, selected) => router.locale === 'bn'
            ? type === 'page' ? `${selected ? 'বর্তমান পৃষ্ঠা' : 'পৃষ্ঠা'} ${page}` : type === 'previous' ? 'আগের পৃষ্ঠা' : 'পরের পৃষ্ঠা'
            : type === 'page' ? `${selected ? 'Current page' : 'Go to page'} ${page}` : type === 'previous' ? 'Previous page' : 'Next page'}
        />
      </Stack>
    </div>
  )
}

export default Pages
