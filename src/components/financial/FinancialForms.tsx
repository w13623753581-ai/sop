import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Input, Select, InputNumber, Form as AntForm, DatePicker } from 'antd';
import { Account, Transaction, Asset } from '../../types';
import { BaseForm } from './BaseForm';
import { accountSchema, transactionSchema, assetSchema } from './validationSchemas';
import dayjs from 'dayjs';

const { TextArea } = Input;

interface AccountFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialValues: Partial<Account>;
  onSubmit: (values: Account) => void;
}

export const AccountForm: React.FC<AccountFormProps> = ({
  isOpen,
  onClose,
  initialValues,
  onSubmit
}) => {
  const title = (initialValues && initialValues.id) ? '编辑账户' : '新建账户';
  
  return (
    <BaseForm
      isOpen={isOpen}
      onClose={onClose}
      initialValues={{
        ...(initialValues || {}),
        name: initialValues?.name || '',
        type: initialValues?.type || 'cash',
        balance: initialValues?.balance || 0,
        lastUpdated: initialValues?.lastUpdated || Date.now(),
        createdAt: initialValues?.createdAt || Date.now()
      } as Account}
      onSubmit={onSubmit}
      validationSchema={accountSchema}
      title={title}
      width={600}
    >
      {(formik) => (
        <>
          <AntForm.Item
            label="账户名称"
            validateStatus={formik.touched.name && formik.errors.name ? 'error' : ''}
            help={formik.touched.name && formik.errors.name ? String(formik.errors.name) : ''}
            required
          >
            <Field
              as={Input}
              name="name"
              placeholder="请输入账户名称"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </AntForm.Item>

          <AntForm.Item
            label="账户类型"
            validateStatus={formik.touched.type && formik.errors.type ? 'error' : ''}
            help={formik.touched.type && formik.errors.type ? String(formik.errors.type) : ''}
            required
          >
            <Field
              as={Select}
              name="type"
              placeholder="请选择账户类型"
              value={formik.values.type}
              onChange={(value) => formik.setFieldValue('type', value)}
              onBlur={formik.handleBlur}
            >
              <Select.Option value="yunshanfu">云闪付</Select.Option>
              <Select.Option value="alipay">支付宝</Select.Option>
              <Select.Option value="wechat">微信</Select.Option>
              <Select.Option value="bank">银行卡</Select.Option>
              <Select.Option value="cash">现金</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Field>
          </AntForm.Item>

          <AntForm.Item
            label="初始余额"
            validateStatus={formik.touched.balance && formik.errors.balance ? 'error' : ''}
            help={formik.touched.balance && formik.errors.balance ? String(formik.errors.balance) : ''}
            required
          >
            <Field
              as={InputNumber}
              name="balance"
              step={0.01}
              min={0}
              placeholder="请输入初始余额"
              value={formik.values.balance}
              onChange={(value) => formik.setFieldValue('balance', value)}
              onBlur={formik.handleBlur}
              style={{ width: '100%' }}
            />
          </AntForm.Item>
        </>
      )}
    </BaseForm>
  );
};

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialValues: Partial<Transaction>;
  onSubmit: (values: Transaction) => void;
  accounts: Account[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  isOpen,
  onClose,
  initialValues,
  onSubmit,
  accounts
}) => {
  const title = (initialValues && initialValues.id) ? '编辑交易' : '新建交易';
  
  return (
    <BaseForm
      isOpen={isOpen}
      onClose={onClose}
      initialValues={{
        ...(initialValues || {}),
        date: initialValues?.date || Date.now(),
        nature: initialValues?.nature || 'expense',
        accountId: initialValues?.accountId || (accounts.length > 0 ? accounts[0].id : ''),
        name: initialValues?.name || '',
        category: initialValues?.category || '',
        amount: initialValues?.amount || 0,
        notes: initialValues?.notes || '',
        tags: initialValues?.tags || [],
        createdAt: initialValues?.createdAt || Date.now()
      } as Transaction}
      onSubmit={onSubmit}
      validationSchema={transactionSchema}
      title={title}
    >
      {(formik) => (
        <>
          <div className="flex gap-4">
            <div className="flex-1">
              <AntForm.Item
                label="日期"
                validateStatus={formik.touched.date && formik.errors.date ? 'error' : ''}
                help={formik.touched.date && formik.errors.date ? String(formik.errors.date) : ''}
                required
              >
                <DatePicker
                  value={formik.values.date ? dayjs(formik.values.date) : null}
                  onChange={(date) => formik.setFieldValue('date', date ? date.valueOf() : Date.now())}
                  style={{ width: '100%' }}
                  placeholder="请选择日期"
                />
              </AntForm.Item>
            </div>
            <div className="flex-1">
              <AntForm.Item
                label="类型"
                validateStatus={formik.touched.nature && formik.errors.nature ? 'error' : ''}
                help={formik.touched.nature && formik.errors.nature ? String(formik.errors.nature) : ''}
                required
              >
                <Field
                  as={Select}
                  name="nature"
                  placeholder="请选择交易类型"
                  value={formik.values.nature}
                  onChange={(value) => formik.setFieldValue('nature', value)}
                  onBlur={formik.handleBlur}
                >
                  <Select.Option value="income">收入</Select.Option>
                  <Select.Option value="expense">支出</Select.Option>
                </Field>
              </AntForm.Item>
            </div>
          </div>

          <AntForm.Item
            label="账户"
            validateStatus={formik.touched.accountId && formik.errors.accountId ? 'error' : ''}
            help={formik.touched.accountId && formik.errors.accountId ? String(formik.errors.accountId) : ''}
            required
          >
            <Field
              as={Select}
              name="accountId"
              placeholder="请选择账户"
              value={formik.values.accountId}
              onChange={(value) => formik.setFieldValue('accountId', value)}
              onBlur={formik.handleBlur}
            >
              {accounts.map(account => (
                <Select.Option key={account.id} value={account.id}>
                  {account.name}
                </Select.Option>
              ))}
            </Field>
          </AntForm.Item>

          <AntForm.Item
            label="名称"
            validateStatus={formik.touched.name && formik.errors.name ? 'error' : ''}
            help={formik.touched.name && formik.errors.name ? String(formik.errors.name) : ''}
            required
          >
            <Field
              as={Input}
              name="name"
              placeholder="请输入交易名称"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </AntForm.Item>

          <div className="flex gap-4">
            <div className="flex-1">
              <AntForm.Item
                label="类别"
                validateStatus={formik.touched.category && formik.errors.category ? 'error' : ''}
                help={formik.touched.category && formik.errors.category ? String(formik.errors.category) : ''}
                required
              >
                <Field
                  as={Input}
                  name="category"
                  placeholder="请输入交易类别"
                  value={formik.values.category}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </AntForm.Item>
            </div>
            <div className="flex-1">
              <AntForm.Item
                label="金额"
                validateStatus={formik.touched.amount && formik.errors.amount ? 'error' : ''}
                help={formik.touched.amount && formik.errors.amount ? String(formik.errors.amount) : ''}
                required
              >
                <Field
                  as={InputNumber}
                  name="amount"
                  step={0.01}
                  min={0.01}
                  placeholder="请输入金额"
                  value={formik.values.amount}
                  onChange={(value) => formik.setFieldValue('amount', value)}
                  onBlur={formik.handleBlur}
                  style={{ width: '100%' }}
                />
              </AntForm.Item>
            </div>
          </div>

          <AntForm.Item
            label="备注"
            validateStatus={formik.touched.notes && formik.errors.notes ? 'error' : ''}
            help={formik.touched.notes && formik.errors.notes ? String(formik.errors.notes) : ''}
          >
            <Field
              as={TextArea}
              name="notes"
              rows={3}
              placeholder="请输入备注"
              value={formik.values.notes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </AntForm.Item>
        </>
      )}
    </BaseForm>
  );
};

interface AssetFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialValues: Partial<Asset>;
  onSubmit: (values: Asset) => void;
}

export const AssetForm: React.FC<AssetFormProps> = ({
  isOpen,
  onClose,
  initialValues,
  onSubmit
}) => {
  const title = (initialValues && initialValues.id) ? '编辑资产' : '添加资产';
  
  return (
    <BaseForm
      isOpen={isOpen}
      onClose={onClose}
      initialValues={{
        ...(initialValues || {}),
        name: initialValues?.name || '',
        type: initialValues?.type || 'cash',
        amount: initialValues?.amount || 0,
        yieldRate: initialValues?.yieldRate || 0,
        purchaseDate: initialValues?.purchaseDate || Date.now(),
        tags: initialValues?.tags || [],
        notes: initialValues?.notes || '',
        lastUpdate: initialValues?.lastUpdate || Date.now()
      } as Asset}
      onSubmit={onSubmit}
      validationSchema={assetSchema}
      title={title}
    >
      {(formik) => (
        <>
          <AntForm.Item
            label="资产名称"
            validateStatus={formik.touched.name && formik.errors.name ? 'error' : ''}
            help={formik.touched.name && formik.errors.name ? String(formik.errors.name) : ''}
            required
          >
            <Field
              as={Input}
              name="name"
              placeholder="请输入资产名称"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </AntForm.Item>

          <AntForm.Item
            label="资产类型"
            validateStatus={formik.touched.type && formik.errors.type ? 'error' : ''}
            help={formik.touched.type && formik.errors.type ? String(formik.errors.type) : ''}
            required
          >
            <Field
              as={Select}
              name="type"
              placeholder="请选择资产类型"
              value={formik.values.type}
              onChange={(value) => formik.setFieldValue('type', value)}
              onBlur={formik.handleBlur}
            >
              <Select.Option value="cash">现金</Select.Option>
              <Select.Option value="bank">银行存款</Select.Option>
              <Select.Option value="stock">股票</Select.Option>
              <Select.Option value="fund">基金</Select.Option>
              <Select.Option value="real-estate">房地产</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Field>
          </AntForm.Item>

          <div className="flex gap-4">
            <div className="flex-1">
              <AntForm.Item
                label="金额"
                validateStatus={formik.touched.amount && formik.errors.amount ? 'error' : ''}
                help={formik.touched.amount && formik.errors.amount ? String(formik.errors.amount) : ''}
                required
              >
                <Field
                  as={InputNumber}
                  name="amount"
                  step={0.01}
                  min={0}
                  placeholder="请输入金额"
                  value={formik.values.amount}
                  onChange={(value) => formik.setFieldValue('amount', value)}
                  onBlur={formik.handleBlur}
                  style={{ width: '100%' }}
                />
              </AntForm.Item>
            </div>
            <div className="flex-1">
              <AntForm.Item
                label="收益率 (%)"
                validateStatus={formik.touched.yieldRate && formik.errors.yieldRate ? 'error' : ''}
                help={formik.touched.yieldRate && formik.errors.yieldRate ? String(formik.errors.yieldRate) : ''}
              >
                <Field
                  as={InputNumber}
                  name="yieldRate"
                  step={0.01}
                  placeholder="请输入收益率"
                  value={formik.values.yieldRate}
                  onChange={(value) => formik.setFieldValue('yieldRate', value)}
                  onBlur={formik.handleBlur}
                  style={{ width: '100%' }}
                />
              </AntForm.Item>
            </div>
          </div>

          <AntForm.Item
            label="购买日期"
            validateStatus={formik.touched.purchaseDate && formik.errors.purchaseDate ? 'error' : ''}
            help={formik.touched.purchaseDate && formik.errors.purchaseDate ? String(formik.errors.purchaseDate) : ''}
            required
          >
            <DatePicker
              value={formik.values.purchaseDate ? dayjs(formik.values.purchaseDate) : null}
              onChange={(date) => formik.setFieldValue('purchaseDate', date ? date.valueOf() : Date.now())}
              style={{ width: '100%' }}
              placeholder="请选择购买日期"
            />
          </AntForm.Item>

          <AntForm.Item
            label="标签 (逗号分隔)"
            validateStatus={formik.touched.tags && formik.errors.tags ? 'error' : ''}
            help={formik.touched.tags && formik.errors.tags ? String(formik.errors.tags) : ''}
          >
            <Field
              as={Input}
              name="tags"
              value={Array.isArray(formik.values.tags) ? formik.values.tags.join(', ') : ''}
              onChange={(e) => formik.setFieldValue('tags', e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag))}
              placeholder="请输入标签，用逗号分隔"
            />
          </AntForm.Item>

          <AntForm.Item
            label="备注"
            validateStatus={formik.touched.notes && formik.errors.notes ? 'error' : ''}
            help={formik.touched.notes && formik.errors.notes ? String(formik.errors.notes) : ''}
          >
            <Field
              as={TextArea}
              name="notes"
              rows={3}
              placeholder="请输入备注"
              value={formik.values.notes}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </AntForm.Item>
        </>
      )}
    </BaseForm>
  );
};
