import React, { Component } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import * as utils from "../utils";

class BalanceOutput extends Component {
  render() {
    if (!this.props.userInput.format) {
      return null;
    }

    return (
      <div className="output">
        <p>
          Total Debit: {this.props.totalDebit} Total Credit:{" "}
          {this.props.totalCredit}
          <br />
          Balance from account {this.props.userInput.startAccount ||
            "*"} to {this.props.userInput.endAccount || "*"} from period{" "}
          {utils.dateToString(this.props.userInput.startPeriod)} to{" "}
          {utils.dateToString(this.props.userInput.endPeriod)}
        </p>
        {this.props.userInput.format === "CSV" ? (
          <pre>{utils.toCSV(this.props.balance)}</pre>
        ) : null}
        {this.props.userInput.format === "HTML" ? (
          <table className="table">
            <thead>
              <tr>
                <th>ACCOUNT</th>
                <th>DESCRIPTION</th>
                <th>DEBIT</th>
                <th>CREDIT</th>
                <th>BALANCE</th>
              </tr>
            </thead>
            <tbody>
              {this.props.balance.map((entry, i) => (
                <tr key={i}>
                  <th scope="row">{entry.ACCOUNT}</th>
                  <td>{entry.DESCRIPTION}</td>
                  <td>{entry.DEBIT}</td>
                  <td>{entry.CREDIT}</td>
                  <td>{entry.BALANCE}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    );
  }
}

BalanceOutput.propTypes = {
  balance: PropTypes.arrayOf(
    PropTypes.shape({
      ACCOUNT: PropTypes.number.isRequired,
      DESCRIPTION: PropTypes.string.isRequired,
      DEBIT: PropTypes.number.isRequired,
      CREDIT: PropTypes.number.isRequired,
      BALANCE: PropTypes.number.isRequired,
    })
  ).isRequired,
  totalCredit: PropTypes.number.isRequired,
  totalDebit: PropTypes.number.isRequired,
  userInput: PropTypes.shape({
    startAccount: PropTypes.number,
    endAccount: PropTypes.number,
    startPeriod: PropTypes.date,
    endPeriod: PropTypes.date,
    format: PropTypes.string,
  }).isRequired,
};

export default connect((state) => {
  let balance = [];

  /* YOUR CODE GOES HERE */
  const filteredAccounts = state.accounts.filter((account) => {
    const accountNum = account.ACCOUNT;

    const start = isNaN(state.userInput.startAccount)
      ? 0
      : state.userInput.startAccount;
    const end = isNaN(state.userInput.endAccount)
      ? Infinity
      : state.userInput.endAccount;

    return accountNum >= start && accountNum <= end;
  });

  const filteredJournal = state.journalEntries.filter((entry) => {
    const entryDate = entry.PERIOD;
    const startDate = state.userInput.startPeriod;
    const endDate = state.userInput.endPeriod;

    const validStart = !isNaN(startDate.valueOf());
    const validEnd = !isNaN(endDate.valueOf());

    if (!validStart && !validEnd) return true;
    if (!validStart) return entryDate <= endDate;
    if (!validEnd) return entryDate >= startDate;

    return entryDate >= startDate && entryDate <= endDate;
  });

  balance = filteredAccounts
    .map((account) => {
      const accountEntries = filteredJournal.filter(
        (entry) => entry.ACCOUNT === account.ACCOUNT
      );

      const totalDebit = accountEntries.reduce(
        (acc, entry) => acc + entry.DEBIT,
        0
      );
      const totalCredit = accountEntries.reduce(
        (acc, entry) => acc + entry.CREDIT,
        0
      );

      return {
        ACCOUNT: account.ACCOUNT,
        DESCRIPTION: account.LABEL,
        DEBIT: totalDebit,
        CREDIT: totalCredit,
        BALANCE: totalDebit - totalCredit,
      };
    })
    .filter((entry) => entry.DEBIT !== 0 || entry.CREDIT !== 0);

  const totalCredit = balance.reduce((acc, entry) => acc + entry.CREDIT, 0);
  const totalDebit = balance.reduce((acc, entry) => acc + entry.DEBIT, 0);

  return {
    balance,
    totalCredit,
    totalDebit,
    userInput: state.userInput,
  };
})(BalanceOutput);
