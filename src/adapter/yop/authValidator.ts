import { Regex } from '@/constants';
import * as Yup from 'yup';

export const signInValidationSchema = Yup.object().shape({
  email: Yup.string()
    .matches(Regex.EMAIL_REGEX, 'Please enter a valid email address')
    .required('Email is required'),
  password: Yup.string()
    .matches(Regex.PASSWORD_REGEX, 'Password must contain at least 6 characters, including 1 letter and 1 number')
    .required('Password is required'),
});