import * as Yup from 'yup';
import { Account, Transaction, Asset } from '../../types';

// 账户表单验证Schema
export const accountSchema = Yup.object().shape({
  name: Yup.string().required('请输入账户名称'),
  type: Yup.string()
    .oneOf(['yunshanfu', 'alipay', 'wechat', 'bank', 'cash', 'other'])
    .required('请选择账户类型'),
  balance: Yup.number().min(0, '余额不能为负数').required('请输入余额'),
  lastUpdated: Yup.number().default(Date.now),
  createdAt: Yup.number().default(Date.now)
}) as Yup.Schema<Account>;

// 交易表单验证Schema
export const transactionSchema = Yup.object().shape({
  date: Yup.number().required('请选择日期'),
  nature: Yup.string()
    .oneOf(['income', 'expense'])
    .required('请选择交易类型'),
  accountId: Yup.string().required('请选择账户'),
  name: Yup.string().required('请输入交易名称'),
  category: Yup.string().required('请输入交易类别'),
  amount: Yup.number().min(0.01, '金额必须大于0').required('请输入金额'),
  notes: Yup.string().default(''),
  tags: Yup.array().of(Yup.string()).default([]),
  createdAt: Yup.number().default(Date.now)
}) as Yup.Schema<Transaction>;

// 资产表单验证Schema
export const assetSchema = Yup.object().shape({
  name: Yup.string().required('请输入资产名称'),
  type: Yup.string()
    .oneOf(['cash', 'bank', 'stock', 'fund', 'real-estate', 'other'])
    .required('请选择资产类型'),
  amount: Yup.number().min(0, '金额不能为负数').required('请输入金额'),
  yieldRate: Yup.number().default(0),
  purchaseDate: Yup.number().required('请选择购买日期'),
  tags: Yup.array().of(Yup.string()).default([]),
  notes: Yup.string().default(''),
  lastUpdate: Yup.number().default(Date.now)
}) as Yup.Schema<Asset>;
